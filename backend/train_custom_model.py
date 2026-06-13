from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
import pandas as pd
import joblib

data = pd.read_csv("dataset.csv")

X = data["url"]
y = data["label"]

vectorizer = TfidfVectorizer()
X_vec = vectorizer.fit_transform(X)

model = LogisticRegression()
model.fit(X_vec, y)

joblib.dump(model, "custom_model.pkl")
joblib.dump(vectorizer, "vectorizer.pkl")

print("Model and vectorizer trained and saved separately using joblib!")
