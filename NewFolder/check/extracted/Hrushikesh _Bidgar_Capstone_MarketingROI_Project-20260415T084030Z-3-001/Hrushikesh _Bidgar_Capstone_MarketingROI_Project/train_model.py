import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, roc_auc_score, classification_report

# ---------------------------
# 1 Load Dataset
# ---------------------------

data = pd.read_csv("../data/model_churn_dataset.csv")

print("Dataset loaded successfully")
print("Shape:", data.shape)

# ---------------------------
# 2 Define Features and Target
# ---------------------------

X = data.drop(columns=["user_id", "churn"])
y = data["churn"]

# ---------------------------
# 3 Train Test Split
# ---------------------------

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print("Training samples:", X_train.shape[0])
print("Testing samples:", X_test.shape[0])

# ---------------------------
# 4 Train Model
# ---------------------------

model = RandomForestClassifier(
    n_estimators=200,
    max_depth=8,
    random_state=42
)

model.fit(X_train, y_train)

print("Model training completed")

# ---------------------------
# 5 Predictions
# ---------------------------

y_pred = model.predict(X_test)
y_prob = model.predict_proba(X_test)[:,1]

# ---------------------------
# 6 Model Evaluation
# ---------------------------

accuracy = accuracy_score(y_test, y_pred)
roc_auc = roc_auc_score(y_test, y_prob)

print("\nModel Performance")
print("------------------")
print("Accuracy:", accuracy)
print("ROC AUC:", roc_auc)

print("\nClassification Report")
print(classification_report(y_test, y_pred))

# ---------------------------
# 7 Feature Importance
# ---------------------------

feature_importance = pd.Series(
    model.feature_importances_,
    index=X.columns
).sort_values(ascending=False)

print("\nTop Important Features:")
print(feature_importance.head(10))

# ---------------------------
# 8 Save Model
# ---------------------------

joblib.dump(model, "../models/churn_model.pkl")

print("\nModel saved as churn_model.pkl")