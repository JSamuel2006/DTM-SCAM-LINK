import os
from ml_model import predict_url

test_urls = [
    "google.com",
    "amazon.in",
    "microsoft.com",
    "amazon-secure-login.xyz",
    "verify-paytm-account.net",
    "go0gle-login.top"
]

print(f"{'URL':<30} | {'LABEL':<10} | {'SCORE'}")
print("-" * 55)

for url in test_urls:
    score, label, reasons = predict_url(url)
    print(f"{url:<30} | {label.upper():<10} | {score}/100")

