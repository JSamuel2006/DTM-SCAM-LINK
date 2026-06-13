import re
import math
import joblib
import pandas as pd
import os
import difflib
from urllib.parse import urlparse

# Define the exhaustive list of features in perfect order for predictability
FEATURE_ORDER = [
    'url_length',
    'dot_count',
    'hyphen_count',
    'digit_count',
    'has_ip',
    'has_https',
    'suspicious_kw_count',
    'subdomain_depth',      
    'has_suspicious_tld',
    'domain_entropy',
    'url_entropy',          
    'digit_ratio',          
    'keyword_density',      
    'brand_impersonation'   # new flag added for similarity algorithms
]

def shannon_entropy(data):
    if not data:
        return 0.0
    entropy = 0.0
    for x in set(data):
        p_x = float(data.count(x)) / len(data)
        entropy += - p_x * math.log(p_x, 2)
    return entropy

def extract_features(url):
    """Deep inspection of the URL converting text into complex numerical signals."""
    if not isinstance(url, str):
        url = str(url)
    
    features = {}
    
    # Fundamental String Operations
    url_len = len(url)
    features['url_length'] = url_len if url_len > 0 else 1
    features['dot_count'] = url.count('.')
    features['hyphen_count'] = url.count('-')
    
    digits = sum(c.isdigit() for c in url)
    features['digit_count'] = digits
    
    # Advanced Parsing Mechanism (Explicitly pulling domain components via urllib)
    try:
        parse_url = url if "://" in url else "http://" + url
        parsed = urlparse(parse_url)
        domain = parsed.netloc
        if '@' in domain:
            domain = domain.split('@')[-1]
    except Exception:
        domain = url

    # Digit Ratio scoped exclusively to the Domain
    domain_len = len(domain) if len(domain) > 0 else 1
    domain_digits = sum(c.isdigit() for c in domain)
    features['digit_ratio'] = domain_digits / domain_len
    
    # IP & Protocols
    features['has_ip'] = 1 if re.search(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', domain) else 0
    features['has_https'] = 1 if url.startswith('https://') else 0
    
    # Keyword Density (Aggressive scan for highest volume phishing vectors)
    suspicious_keywords = ['login', 'verify', 'secure', 'bank', 'update', 'free']
    kw_count = sum(url.lower().count(kw) for kw in suspicious_keywords)
    features['suspicious_kw_count'] = kw_count
    
    # Density metric measures total characters of matched keywords against URL length
    kw_characters = sum(len(kw) * url.lower().count(kw) for kw in suspicious_keywords)
    features['keyword_density'] = kw_characters / features['url_length']
    
    # Depth analysis
    tokens = domain.split('.')
    if len(tokens) > 2 and not features['has_ip']:
        features['subdomain_depth'] = len(tokens) - 2
    else:
        features['subdomain_depth'] = 0
        
    # TLD Analysis explicitly checking known scam zones
    suspicious_tlds = ['.xyz', '.top', '.club', '.tk']
    features['has_suspicious_tld'] = 1 if any(domain.endswith(tld) for tld in suspicious_tlds) else 0

    # Brand Similarity Logic (Catching typosquatting effectively)
    target_brands = ['amazon', 'google', 'microsoft', 'paytm', 'facebook']
    features['brand_impersonation'] = 0
    clean_domain = domain.split('.')[0].lower() # Capture the primary token
    
    for brand in target_brands:
        similarity = difflib.SequenceMatcher(None, brand, clean_domain).ratio()
        if 0.75 < similarity < 1.0: # Close enough to be a typo, but not an exact domain match
            features['brand_impersonation'] = 1
            break
            
    # Complex Mathematical Entropy Analysis
    features['domain_entropy'] = shannon_entropy(domain)
    features['url_entropy'] = shannon_entropy(url)
    
    return features


# Globally load model on startup as requested
model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
try:
    GLOBAL_MODEL = joblib.load(model_path)
except FileNotFoundError:
    GLOBAL_MODEL = None

def generate_reasons(url, features_dict):
    """
    Generates human-readable AI reasoning based on the extracted features.
    Returns a list of explanation strings.
    """
    reasons = []

    # Parse domain for reasoning context
    try:
        parse_url = url if "://" in url else "http://" + url
        parsed = urlparse(parse_url)
        domain = parsed.netloc
        if '@' in domain:
            domain = domain.split('@')[-1]
    except Exception:
        domain = url

    # 1. Keyword detection
    suspicious_keywords = ['login', 'verify', 'secure', 'bank', 'update', 'free']
    found_keywords = [kw for kw in suspicious_keywords if kw in url.lower()]
    if found_keywords:
        reasons.append(f"URL contains suspicious keyword(s): {', '.join(found_keywords)}")

    # 2. Brand impersonation
    if features_dict.get('brand_impersonation', 0) == 1:
        target_brands = ['amazon', 'google', 'microsoft', 'paytm', 'facebook']
        clean_domain = domain.split('.')[0].lower()
        best_match = None
        best_score = 0
        for brand in target_brands:
            sim = difflib.SequenceMatcher(None, brand, clean_domain).ratio()
            if sim > best_score:
                best_score = sim
                best_match = brand
        if best_match:
            reasons.append(f"Domain is very similar to '{best_match}' (possible phishing)")

    # 3. Suspicious TLD
    if features_dict.get('has_suspicious_tld', 0) == 1:
        tld = '.' + domain.rsplit('.', 1)[-1] if '.' in domain else ''
        reasons.append(f"Suspicious TLD detected ({tld})")

    # 4. Subdomain depth
    if features_dict.get('subdomain_depth', 0) >= 2:
        reasons.append(f"High number of subdomains detected ({features_dict['subdomain_depth']} levels deep)")

    # 5. No HTTPS
    if features_dict.get('has_https', 0) == 0:
        reasons.append("No HTTPS encryption detected")

    # 6. Digit ratio in domain
    if features_dict.get('digit_ratio', 0) > 0.15:
        reasons.append("Contains many digits in domain (unusual pattern)")

    # 7. URL length
    if features_dict.get('url_length', 0) > 75:
        reasons.append(f"Unusually long URL ({features_dict['url_length']} characters)")

    # 8. High entropy
    if features_dict.get('url_entropy', 0) > 4.0:
        reasons.append("High URL entropy (randomized characters detected)")

    # 9. IP address in URL
    if features_dict.get('has_ip', 0) == 1:
        reasons.append("IP address used instead of domain name")

    # 10. Keyword density
    if features_dict.get('keyword_density', 0) > 0.15:
        reasons.append("High density of phishing keywords in URL")

    return reasons


def predict_url(url):
    """
    Predicts whether a URL is safe or scam using the newly expanded model.pkl.
    Returns:
        tuple: (score, prediction_label_string, reasons_list)
    """
    model = GLOBAL_MODEL
    if model is None:
        model = joblib.load(model_path) # Fallback
    
    features_dict = extract_features(url)
    
    # Cast to a secure Pandas DataFrame, fillna sequentially 
    feature_df = pd.DataFrame([features_dict], columns=FEATURE_ORDER).fillna(0)
    
    probabilities = model.predict_proba(feature_df)[0]
    
    if len(probabilities) > 1:
        scam_probability = probabilities[1]
    else:
        # Fallback if only 1 class is predicted
        scam_probability = float(model.predict(feature_df)[0])
        
    # Prevent completely NaN scores
    if pd.isna(scam_probability):
        scam_probability = 0.0
        
    score = int(scam_probability * 100)
    
    # Explicit threshold
    label = "scam" if scam_probability > 0.5 else "safe"

    # Generate explainable AI reasoning
    reasons = generate_reasons(url, features_dict)
    
    return score, label, reasons

