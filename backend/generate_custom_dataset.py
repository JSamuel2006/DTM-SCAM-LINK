import random

brands = ["amazon", "google", "facebook", "paypal", "microsoft"]
typos = ["o", "0", "oo", "rn", "l"]
tlds = [".com", ".in", ".xyz", ".net", ".co"]

def make_scam():
    brand = random.choice(brands)
    typo = random.choice(typos)
    tld = random.choice(tlds)
    return brand.replace("o", typo) + tld

data = []

# Generate scam links
for _ in range(500):
    data.append(f"{make_scam()},1")

# Generate safe links
safe = [
    "google.com","amazon.in","facebook.com",
    "paypal.com","microsoft.com","apple.com"
]

for _ in range(500):
    data.append(f"{random.choice(safe)},0")

# Save file
with open("dataset.csv", "w") as f:
    f.write("url,label\n")
    for row in data:
        f.write(row + "\n")

print("Dataset created!")
