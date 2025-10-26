from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text, plot_tree
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import matplotlib.pyplot as plt
from io import BytesIO
import base64
import seaborn as sns

app = FastAPI()

DATA_PATH = "data/adclickuserbehaviour.csv"
FOREST_FIRE_PATH = "data/forestfire.csv"

# Allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Root ---
@app.get("/")
def read_root():
    return {"message": "ML Explorer Backend is running!"}

# --- Numeric Columns Endpoint ---
@app.get("/numeric-columns")
def numeric_columns():
    try:
        df = pd.read_csv(DATA_PATH)
        for col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="ignore")
        numeric_cols = df.select_dtypes(include="number").columns.tolist()
        return {"numeric_columns": numeric_cols}
    except Exception as e:
        return {"error": str(e)}

# --- Decision Tree Classification ---
@app.get("/decision-tree-classification")
def decision_tree_classification(
    target: str = Query(...),
    features: list[str] = Query(...),
    max_depth: int = Query(4),
    test_size: float = Query(0.2)
):
    try:
        df = pd.read_csv(DATA_PATH)
        for col in [target] + features:
            if col not in df.columns:
                return {"error": f"Column '{col}' not found."}

        X = df[features].copy()
        for c in X.select_dtypes(include="object").columns:
            X[c] = pd.factorize(X[c])[0]

        y = df[target]
        if y.dtype == "object":
            y = pd.factorize(y)[0]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, stratify=y
        )

        clf = DecisionTreeClassifier(criterion="entropy", max_depth=max_depth, random_state=42)
        clf.fit(X_train, y_train)
        y_pred = clf.predict(X_test)

        metrics = {
            "Accuracy": accuracy_score(y_test, y_pred),
            "Precision": precision_score(y_test, y_pred, zero_division=0),
            "Recall": recall_score(y_test, y_pred, zero_division=0),
            "F1 Score": f1_score(y_test, y_pred, zero_division=0)
        }

        cm = confusion_matrix(y_test, y_pred).tolist()
        feature_importances = dict(zip(X.columns, clf.feature_importances_))
        tree_rules = export_text(clf, feature_names=list(X.columns))

        fig = plt.figure(figsize=(12,8))
        plot_tree(clf, feature_names=X.columns, class_names=[str(c) for c in np.unique(y)],
                  filled=True, rounded=True)
        buf = BytesIO()
        plt.savefig(buf, format="png")
        plt.close(fig)
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode("utf-8")

        return {
            "metrics": metrics,
            "confusion_matrix": cm,
            "feature_importances": feature_importances,
            "tree_rules": tree_rules,
            "tree_image": img_base64
        }

    except Exception as e:
        return {"error": str(e)}

# --- SVM Classification ---
@app.get("/svm-classification")
def svm_classification(
    target: str = Query(...),
    features: list[str] = Query(...),
    kernel: str = Query("linear"),
    C: float = Query(1.0),
    test_size: float = Query(0.2)
):
    try:
        df = pd.read_csv(DATA_PATH)
        for col in [target] + features:
            if col not in df.columns:
                return {"error": f"Column '{col}' not found."}

        X = df[features].copy()
        for c in X.select_dtypes(include="object"):
            X[c] = pd.factorize(X[c])[0]

        y = df[target]
        if y.dtype == "object":
            y = pd.factorize(y)[0]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, stratify=y, random_state=42
        )

        clf = SVC(kernel=kernel, C=C, random_state=42)
        clf.fit(X_train, y_train)
        y_pred = clf.predict(X_test)

        metrics = {
            "Accuracy": accuracy_score(y_test, y_pred),
            "Precision": precision_score(y_test, y_pred, zero_division=0),
            "Recall": recall_score(y_test, y_pred, zero_division=0),
            "F1 Score": f1_score(y_test, y_pred, zero_division=0)
        }

        cm = confusion_matrix(y_test, y_pred).tolist()
        return {
            "metrics": metrics,
            "confusion_matrix": cm
        }

    except Exception as e:
        return {"error": str(e)}

# --- Ensemble Learning (Bagging/Boosting) ---
@app.get("/ensemble-classification")
def ensemble_classification(
    model_type: str = Query("bagging"),  # "bagging" or "boosting"
    test_size: float = Query(0.2)
):
    try:
        df = pd.read_csv(FOREST_FIRE_PATH)

        # Create binary target variable
        median_area = df['AreaBurned'].median()
        df['LargeFire'] = (df['AreaBurned'] > median_area).astype(int)
        X = df.drop('AreaBurned', axis=1).drop('LargeFire', axis=1)
        y = df['LargeFire']

        numerical_features = X.columns.tolist()
        categorical_features = []

        preprocessor = ColumnTransformer(
            transformers=[
                ('num', StandardScaler(), numerical_features),
                ('cat', OneHotEncoder(handle_unknown='ignore'), categorical_features)
            ]
        )

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, stratify=y, random_state=42
        )

        if model_type.lower() == "bagging":
            clf = Pipeline([
                ('preprocessor', preprocessor),
                ('classifier', RandomForestClassifier(random_state=42))
            ])
        elif model_type.lower() == "boosting":
            clf = Pipeline([
                ('preprocessor', preprocessor),
                ('classifier', GradientBoostingClassifier(random_state=42))
            ])
        else:
            return {"error": "Invalid model_type. Use 'bagging' or 'boosting'."}

        clf.fit(X_train, y_train)
        y_pred = clf.predict(X_test)

        metrics = {
            "Accuracy": accuracy_score(y_test, y_pred),
            "Precision": precision_score(y_test, y_pred, zero_division=0),
            "Recall": recall_score(y_test, y_pred, zero_division=0),
            "F1 Score": f1_score(y_test, y_pred, zero_division=0)
        }

        cm = confusion_matrix(y_test, y_pred).tolist()

        return {
            "metrics": metrics,
            "confusion_matrix": cm
        }

    except Exception as e:
        return {"error": str(e)}
