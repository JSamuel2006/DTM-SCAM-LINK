import pandas as pd
import random
import csv

def generate_high_quality_dataset():
    safe_urls = set()
    scam_urls = set()

    # 1. Safe URLs (300 items)
    safe_brands = ['google', 'amazon', 'microsoft', 'apple', 'netflix', 'facebook', 'linkedin', 'twitter', 'github', 'paypal', 'paytm']
    safe_tlds = ['.com', '.org', '.net', '.in', '.co.uk', '.edu']
    safe_paths = ['/', '/login', '/home', '/about', '/contact', '/settings', '/profile', '/auth', '/support', '/help', '/dashboard', '/user/settings']

    while len(safe_urls) < 300:
        protocol = "https://" if random.random() > 0.3 else ("http://" if random.random() > 0.5 else "")
        www = "www." if random.random() > 0.5 else ""
        brand = random.choice(safe_brands)
        tld = random.choice(safe_tlds)
        path = random.choice(safe_paths) if random.random() > 0.2 else ''
        
        url = f"{protocol}{www}{brand}{tld}{path}"
        safe_urls.add(url)

    # 2. Scam URLs (300 items)
    scam_tlds = ['.xyz', '.top', '.club', '.tk', '.online', '.site', '.info']
    scam_keywords = ['login', 'verify', 'secure', 'bank', 'update', 'free', 'auth', 'claim', 'prize', 'support']
    scam_brands = ['amazon', 'paypal', 'google', 'paytm', 'microsoft', 'facebook', 'apple', 'netflix']

    while len(scam_urls) < 300:
        protocol = "http://" if random.random() > 0.4 else ("https://" if random.random() > 0.5 else "")
        www = "www." if random.random() > 0.8 else ""
        strategy = random.choice(['impersonation', 'typo', 'subdomain', 'keyword'])

        if strategy == 'impersonation':
            brand = random.choice(scam_brands)
            kw = random.choice(scam_keywords)
            tld = random.choice(scam_tlds)
            domain = f"{brand}-{kw}{tld}"
            path = random.choice(['/auth', '/verify', '/login.php']) if random.random() > 0.5 else ""
            
        elif strategy == 'typo':
            brand = random.choice(scam_brands)
            # Generate common typo squats requested (amazoon, go0gle etc)
            typos = {
                'amazon': ['amazoon', 'amz0n', 'amaz0n'],
                'google': ['go0gle', 'goog1e', 'g00gle'],
                'microsoft': ['micros0ft', 'mircosoft'],
                'paypal': ['paypa1', 'paypel'],
                'facebook': ['faceb00k', 'faceboook'],
                'paytm': ['paytmm', 'p4ytm']
            }
            if brand in typos:
                typo_brand = random.choice(typos[brand])
            else:
                typo_brand = brand.replace('o', '0').replace('e', '3').replace('a', '4')
                
            tld = random.choice(['.com', '.net'] + scam_tlds)
            domain = f"{typo_brand}{tld}"
            path = f"/{random.choice(scam_keywords)}"
            
        elif strategy == 'subdomain':
            brand = random.choice(scam_brands)
            tld = random.choice(scam_tlds)
            kw1 = random.choice(scam_keywords)
            kw2 = random.choice(scam_keywords)
            domain = f"{kw1}.{brand}.{kw2}.verify{tld}"
            path = ""
            
        elif strategy == 'keyword':
            kw1 = random.choice(scam_keywords)
            kw2 = random.choice(['account', 'info', 'service', 'portal', 'user'])
            tld = random.choice(scam_tlds)
            domain = f"{kw1}-{kw2}{tld}"
            path = "/login.html" if random.random() > 0.5 else ""

        url = f"{protocol}{www}{domain}{path}"
        scam_urls.add(url)

    # Combine into a dataset
    dataset = []
    for u in safe_urls:
        dataset.append({'url': u, 'label': 0})
    for u in scam_urls:
        dataset.append({'url': u, 'label': 1})

    # Shuffle the dataset
    random.shuffle(dataset)

    # Save to CSV
    df = pd.DataFrame(dataset)
    df.to_csv("urls.csv", index=False)
    
    print(f"Generated High-Quality Dataset:")
    print(f"Total Rows: {len(df)}")
    print(f"Distribution:\n{df['label'].value_counts().to_string()}")
    print("\nSample Scam URLs:")
    print(df[df['label'] == 1].head(10).to_string())

if __name__ == "__main__":
    generate_high_quality_dataset()
