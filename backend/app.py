import os
import re
import random
import jwt
from datetime import datetime, timedelta
from functools import wraps
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from config import Config
from models import db, User, Scan
import joblib

app = Flask(__name__)
app.config.from_object(Config)

# Load trained model and vectorizer
try:
    model = joblib.load("custom_model.pkl")
    vectorizer = joblib.load("vectorizer.pkl")
except Exception as e:
    print(f"Warning: Failed to load models. {e}")
    model = None
    vectorizer = None
CORS(app)

db.init_app(app)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
            
        try:
            token = token.split(" ")[1] # Bearer <token>
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.filter_by(id=data['user_id']).first()
        except:
            return jsonify({'message': 'Token is invalid!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    def decorated(current_user, *args, **kwargs):
        if current_user.role != 'admin':
            return jsonify({'message': 'Admin privileges required!'}), 403
        return f(current_user, *args, **kwargs)
    return decorated

@app.before_request
def create_tables():
    if getattr(app, '_database_initialized', False) is False:
        db.create_all()
        app._database_initialized = True

@app.route('/', methods=['GET'])
def index():
    return jsonify({
        'status': 'success',
        'message': 'ScanSafe AI Backend is running smoothly!'
    }), 200

@app.route('/signup', methods=['POST'])
def signup():
    data = request.json
    if not data or not data.get('email') or not data.get('password') or not data.get('name'):
        return jsonify({'message': 'Missing data'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'message': 'User already exists'}), 409

    hashed_password = generate_password_hash(data['password'], method='pbkdf2:sha256')
    new_user = User(
        name=data['name'], 
        email=data['email'], 
        password=hashed_password,
        role=data.get('role', 'customer')
    )
    
    db.session.add(new_user)
    db.session.commit()

    return jsonify({'message': 'User created successfully'}), 201

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'message': 'Missing credentials'}), 400

    user = User.query.filter_by(email=data['email']).first()

    if not user or not check_password_hash(user.password, data['password']):
        return jsonify({'message': 'Invalid credentials'}), 401

    token = jwt.encode({
        'user_id': user.id,
        'exp': datetime.utcnow() + timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")

    return jsonify({
        'token': token,
        'user': {
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'role': user.role
        }
    }), 200

def normalize_url(url):
    url = url.lower()
    url = url.replace("www.", "")
    return url

TRUSTED_DOMAINS = [
    "amazon.com",
    "google.com",
    "microsoft.com",
    "facebook.com",
    "apple.com"
]

def get_reasons(url):
    reasons = []

    if "login" in url:
        reasons.append("Contains 'login' keyword")

    if ".xyz" in url or ".top" in url:
        reasons.append("Suspicious domain extension")

    if len(url) > 50:
        reasons.append("Unusually long URL")

    if url.count('.') > 3:
        reasons.append("Too many subdomains")

    if re.search(r"[0-9]", url):
        reasons.append("Contains numbers in domain")

    if not reasons:
        reasons.append("No major phishing indicators detected")

    return reasons

@app.route('/scan', methods=['POST'])
def scan():
    data = request.json
    url = data.get("url")
    source = data.get("platform", data.get("source", "web"))
    name = data.get("name")
    email = data.get("email")

    if not url:
        return jsonify({"message": "URL is required"}), 400

    # Try to get user from JWT token first
    user_id = None
    token = request.headers.get('Authorization')
    if token:
        try:
            token_str = token.split(" ")[1]
            token_data = jwt.decode(token_str, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.filter_by(id=token_data['user_id']).first()
            if current_user:
                user_id = current_user.id
        except:
            pass

    # Fallback: if no user from token, try email field
    if not user_id and email:
        user = User.query.filter_by(email=email).first()
        if not user:
            user_name = name if name else email.split('@')[0]
            user = User(name=user_name, email=email, password='nopassword', role='customer')
            db.session.add(user)
            db.session.commit()
            print(f"User created: {user.email}")
        user_id = user.id

    try:
        if model is None or vectorizer is None:
            return jsonify({"message": "Model or vectorizer not loaded"}), 500

        url = normalize_url(url)

        is_trusted = False
        for domain in TRUSTED_DOMAINS:
            if domain in url:
                score = 95
                result = "safe"
                reasons = ["Trusted domain recognized"]
                is_trusted = True
                break

        if not is_trusted:
            # Convert URL → vector
            X = vectorizer.transform([url])

            # Predict
            prediction = model.predict(X)[0]

            # Probability score
            prob = model.predict_proba(X)[0][1]  # scam probability

            ml_score = int((1 - prob) * 100)
            rule_penalty = 0

            if "login" in url:
                rule_penalty += 20

            if ".xyz" in url:
                rule_penalty += 30

            if len(url) > 50:
                rule_penalty += 10

            score = max(0, min(100, ml_score - rule_penalty))
            result = "safe" if score > 50 else "scam"
            
            reasons = get_reasons(url)

        print(f"Prediction score: {score}")
        print(f"Reasons generated: {reasons}")

        # Save into database table Scan
        print("Saving scan to DB")
        new_scan = Scan(
            user_id=user_id,
            url=url,
            result=result,
            risk_score=score,
            platform=source,
            reasons=reasons
        )
        db.session.add(new_scan)
        db.session.commit()

        return jsonify({
            "score": score,
            "result": result,
            "reasons": reasons
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Prediction error: {str(e)}"}), 500

@app.route('/history', methods=['GET'])
def get_history():
    scans = Scan.query.order_by(Scan.timestamp.desc()).all()
    scan_list = []
    for scan in scans:
        scan_list.append({
            'id': scan.id,
            'url': scan.url,
            'result': scan.result,
            'risk_score': scan.risk_score,
            'platform': scan.platform,
            'timestamp': scan.timestamp.strftime('%Y-%m-%d %H:%M') if scan.timestamp else 'Unknown',
            'reasons': scan.reasons
        })
    return jsonify(scan_list), 200

@app.route('/admin/users', methods=['GET'])
@token_required
@admin_required
def get_users(current_user):
    users = User.query.all()
    user_list = []
    for user in users:
        user_list.append({
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'role': user.role,
            'total_scans': len(user.scans),
            'created_at': user.created_at
        })
    return jsonify({
        'total_users': len(user_list),
        'users': user_list
    }), 200

@app.route('/admin/scans', methods=['GET'])
@token_required
@admin_required
def get_scans(current_user):
    scans = Scan.query.order_by(Scan.timestamp.desc()).all()
    scan_list = []
    for scan in scans:
        scan_list.append({
            'id': scan.id,
            'user_id': scan.user_id,
            'url': scan.url,
            'result': scan.result,
            'score': scan.risk_score,
            'source': scan.platform,
            'timestamp': scan.timestamp.strftime('%Y-%m-%d %H:%M') if scan.timestamp else 'Unknown'
        })
    return jsonify(scan_list), 200

@app.route('/admin/user/<int:user_id>', methods=['GET'])
@token_required
@admin_required
def get_admin_user_details(current_user, user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404
        
    user_data = {
        'id': user.id,
        'name': user.name,
        'email': user.email,
        'role': user.role,
        'created_at': user.created_at,
        'total_scans': len(user.scans)
    }
    
    scans = Scan.query.filter_by(user_id=user.id).order_by(Scan.timestamp.desc()).all()
    scan_list = []
    for scan in scans:
        scan_list.append({
            'id': scan.id,
            'url': scan.url,
            'result': scan.result,
            'score': scan.risk_score,
            'source': scan.platform,
            'timestamp': scan.timestamp.strftime('%Y-%m-%d %H:%M') if scan.timestamp else 'Unknown'
        })
        
    return jsonify({
        'user': user_data,
        'scans': scan_list
    }), 200

@app.route('/admin/stats', methods=['GET'])
@token_required
@admin_required
def get_stats(current_user):
    total_users = User.query.count()
    total_scans = Scan.query.count()
    scam_count = Scan.query.filter_by(result='scam').count()
    safe_count = Scan.query.filter_by(result='safe').count()

    return jsonify({
        'total_users': total_users,
        'total_scans': total_scans,
        'scam_count': scam_count,
        'safe_count': safe_count
    }), 200

@app.route('/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    data = request.json
    if not data:
        return jsonify({'message': 'No data provided'}), 400

    name = data.get('name')
    email = data.get('email')

    if not name or not email:
        return jsonify({'message': 'Name and email are required'}), 400

    # Check if email is being changed and if new email already exists
    if email != current_user.email:
        existing = User.query.filter_by(email=email).first()
        if existing:
            return jsonify({'message': 'Email already in use by another account'}), 409

    current_user.name = name
    current_user.email = email
    db.session.commit()

    return jsonify({
        'message': 'Profile updated successfully',
        'user': {
            'id': current_user.id,
            'name': current_user.name,
            'email': current_user.email,
            'role': current_user.role
        }
    }), 200


@app.route('/dashboard/stats', methods=['GET'])
def dashboard_stats():
    """Return real aggregated data for the Dashboard page."""
    from sqlalchemy import func, extract

    total_scans = Scan.query.count()
    scam_count = Scan.query.filter_by(result='scam').count()
    safe_count = Scan.query.filter_by(result='safe').count()
    detection_rate = round((scam_count / total_scans * 100), 1) if total_scans > 0 else 0

    # Monthly trends: scans and threats grouped by month
    monthly_raw = db.session.query(
        extract('year', Scan.timestamp).label('year'),
        extract('month', Scan.timestamp).label('month'),
        func.count(Scan.id).label('scans'),
        func.sum(db.case((Scan.result == 'scam', 1), else_=0)).label('threats')
    ).group_by('year', 'month').order_by('year', 'month').all()

    month_names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    trends = []
    for row in monthly_raw:
        month_idx = int(row.month) - 1
        trends.append({
            'name': month_names[month_idx],
            'scans': int(row.scans),
            'threats': int(row.threats)
        })

    return jsonify({
        'total_scans': total_scans,
        'threats_found': scam_count,
        'safe_links': safe_count,
        'detection_rate': detection_rate,
        'trends': trends
    }), 200


@app.route('/analytics/stats', methods=['GET'])
def analytics_stats():
    """Return real aggregated data for the Analytics page."""
    from sqlalchemy import func
    from datetime import datetime, timedelta

    # Threats by platform
    platform_raw = db.session.query(
        Scan.platform,
        func.count(Scan.id).label('count')
    ).filter(Scan.result == 'scam').group_by(Scan.platform).all()

    platform_data = []
    for row in platform_raw:
        platform_data.append({
            'name': row.platform.capitalize() if row.platform else 'Unknown',
            'value': int(row.count)
        })

    # If no platform data, return a default entry
    if not platform_data:
        platform_data = [{'name': 'No Data', 'value': 0}]

    # Find most vulnerable platform
    most_vulnerable = max(platform_data, key=lambda x: x['value'])['name'] if platform_data else 'N/A'

    # Weekly scam detections (last 7 days)
    today = datetime.utcnow().date()
    day_names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    weekly_data = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        count = Scan.query.filter(
            Scan.result == 'scam',
            func.date(Scan.timestamp) == day
        ).count()
        weekly_data.append({
            'name': day_names[day.weekday()],
            'scams': count
        })

    # Total blocked threats (scams in last 7 days)
    week_start = today - timedelta(days=6)
    blocked_7d = Scan.query.filter(
        Scan.result == 'scam',
        func.date(Scan.timestamp) >= week_start
    ).count()

    # AI Confidence — average risk_score of safe results
    from sqlalchemy import func as sqlfunc
    avg_safe = db.session.query(sqlfunc.avg(Scan.risk_score)).filter(Scan.result == 'safe').scalar()
    ai_confidence = round(avg_safe, 1) if avg_safe else 99.9

    return jsonify({
        'platform_data': platform_data,
        'most_vulnerable': most_vulnerable,
        'weekly_data': weekly_data,
        'blocked_threats_7d': blocked_7d,
        'ai_confidence': ai_confidence
    }), 200


@app.route('/api/auth/sessions', methods=['GET'])
def get_sessions():
    # Dummy endpoint to satisfy frontend polling
    return jsonify([]), 200

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)
