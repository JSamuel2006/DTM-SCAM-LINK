import joblib, re

model = joblib.load("model.pkl")

def extract_features(url):
    return [
        len(url),
        url.count('.'),
        1 if '@' in url else 0,
        1 if 'https' in url else 0,
        url.count('-'),
        sum(c.isdigit() for c in url),
        1 if re.search(r'login|verify|bank|secure', url) else 0
    ]

test_urls = [
    "www.dghjdgf.com/paypal.co.uk/cycgi-bin/webscrcmd",
    "microsft.com",
    "www.amazon.in",
    "https://www.google.com",
    "http://192.168.1.1/login/verify-bank",
    "http://free-prizes-login.tk/secure/verify",
    "https://facebook.com",
]

for url in test_urls:
    features = extract_features(url)
    pred = model.predict([features])[0]
    prob = model.predict_proba([features])[0]
    label = "scam" if pred == 1 else "safe"
    score = int(prob[1] * 100)
    trust = 100 - score
    print(f"{url}")
    print(f"  => Label: {label}, Scam Prob: {score}%, Trust Score: {trust}/100")
    print(f"  => Features: {features}")
    print()
