import requests
import json

URL = "http://localhost:5000/scan"

# We first need to sign up and log in to get a token
signup_data = {
    "email": "test_btn@test.com",
    "password": "pass",
    "name": "tester"
}

requests.post("http://localhost:5000/signup", json=signup_data)
login_res = requests.post("http://localhost:5000/login", json=signup_data)
try:
    token = login_res.json().get("token")
except:
    token = None

print(f"Token: {token}")

if token:
    headers = {"Authorization": f"Bearer {token}"}
    res = requests.post(URL, json={"url": "http://192.168.1.1/login.php"}, headers=headers)
    print("Status:", res.status_code)
    print("Response:", res.text)
else:
    print("Could not login. Is server running?")
