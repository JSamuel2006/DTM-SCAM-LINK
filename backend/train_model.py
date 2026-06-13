import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import joblib
import os

# Import the new advanced features set from local ml_model module
from ml_model import extract_features, FEATURE_ORDER

def evaluate_model(model, X, y, cv_folds):
    """Securely assesses a model preventing overfitting through k-folds."""
    scores = cross_val_score(model, X, y, cv=cv_folds, scoring='accuracy', n_jobs=-1)
    return scores.mean(), scores.std()

def main():
    print("Loading dataset 'urls.csv'...")
    try:
        df = pd.read_csv("urls.csv")
    except FileNotFoundError:
        print("Error: urls.csv not found! Please run python generate_dataset.py first.")
        return

    print(f"Dataset securely loaded with {len(df)} rows.")

    print("\nExtracting robust feature matrices via ml_model analytics...")
    
    # Process features mapping to exactly match the 13-feature array requirements
    features_list = df['url'].apply(lambda u: [extract_features(u)[f] for f in FEATURE_ORDER]).tolist()
    
    # Securely force zero-filling upon any mathematical NaN occurrences 
    X = pd.DataFrame(features_list, columns=FEATURE_ORDER).fillna(0)
    y = df['label']

    # Strategy Configuration
    print("\nExecuting Experimental AI Strategy...")
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    
    models = {
        "RandomForest": RandomForestClassifier(n_estimators=150, max_depth=10, random_state=42),
        "GradientBoosting": GradientBoostingClassifier(n_estimators=150, max_depth=10, random_state=42)
    }

    champion_name = None
    champion_score = 0
    champion_model = None

    print("\nCommencing 5-Fold Cross Validation Tournament:")
    for name, model in models.items():
        print(f" -> Assessing {name}...")
        mean_acc, std_acc = evaluate_model(model, X, y, cv_folds=cv)
        print(f"    Validation Accuracy: {mean_acc:.4f} (+/- {std_acc * 2:.4f})")
        
        if mean_acc > champion_score:
            champion_score = mean_acc
            champion_name = name
            champion_model = model

    print(f"\n==================================================")
    print(f"CHAMPION DETERMINED: {champion_name} ({champion_score:.4f} CV Acc)")
    print(f"==================================================")

    # 80/20 train/test split on the Champion Model to extract standard confusion matrix telemetry
    print("\nSplitting dataset into 80/20 for local telemetry confirmation...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print(f"Re-training {champion_name} on primary distribution...")
    champion_model.fit(X_train, y_train)

    y_pred = champion_model.predict(X_test)
    
    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred)

    print("\nTelemetry Output on Hold-Out Test Set:")
    print(f"Accuracy:  {acc:.4f}")
    print(f"Precision: {prec:.4f}")
    print(f"Recall:    {rec:.4f}")
    print(f"F1 Score:  {f1:.4f}")
    
    print("\nConfusion Matrix:")
    print(cm)
    print("(Rows: Actual [Safe, Scam], Columns: Predicted [Safe, Scam])")

    # Serialize Champion object as our core predictive model
    model_path = "model.pkl"
    joblib.dump(champion_model, model_path)
    print(f"\nModel pipeline optimization complete! AI securely saved to {model_path}.")

if __name__ == "__main__":
    main()
