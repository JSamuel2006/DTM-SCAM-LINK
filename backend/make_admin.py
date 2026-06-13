from app import app, db, User

def make_admin(email):
    with app.app_context():
        user = User.query.filter_by(email=email).first()
        if user:
            user.role = 'admin'
            db.session.commit()
            print(f"Success! {email} has been promoted to Admin.")
        else:
            print(f"Error: Could not find user with email {email}")

if __name__ == "__main__":
    email_to_promote = input("Enter the email of the account to promote to admin: ")
    make_admin(email_to_promote)
