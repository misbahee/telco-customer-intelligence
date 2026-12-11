"""Export static ML weights, evaluation metrics, EDA figures, and notebook content for the web app."""

from __future__ import annotations

import base64
import json
import shutil
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from src.preprocessing import clean_telco_data  # noqa: E402

OUT_DIR = ROOT / "web" / "public" / "data"
CHARTS_DIR = OUT_DIR / "charts"

CATEGORICAL_COLS = [
    "gender",
    "SeniorCitizen",
    "Partner",
    "Dependents",
    "PhoneService",
    "MultipleLines",
    "InternetService",
    "OnlineSecurity",
    "OnlineBackup",
    "DeviceProtection",
    "TechSupport",
    "StreamingTV",
    "StreamingMovies",
    "Contract",
    "PaperlessBilling",
    "PaymentMethod",
]

PRESETS = [
    {
        "id": "high-risk-fiber",
        "name": "High-Risk New Fiber",
        "tagline": "Month-to-month · Fiber optic · Electronic check · 5 mo",
        "profile": {
            "gender": "Male",
            "SeniorCitizen": "No",
            "Partner": "No",
            "Dependents": "No",
            "tenure": 5,
            "PhoneService": "Yes",
            "MultipleLines": "No",
            "InternetService": "Fiber optic",
            "OnlineSecurity": "No",
            "OnlineBackup": "No",
            "DeviceProtection": "No",
            "TechSupport": "No",
            "StreamingTV": "No",
            "StreamingMovies": "No",
            "Contract": "Month-to-month",
            "PaperlessBilling": "Yes",
            "PaymentMethod": "Electronic check",
            "MonthlyCharges": 95.0,
            "TotalCharges": 475.0,
        },
    },
    {
        "id": "loyal-two-year",
        "name": "Loyal Two-Year Bundle",
        "tagline": "Two year · DSL + Security & Support · Bank auto-pay · 58 mo",
        "profile": {
            "gender": "Female",
            "SeniorCitizen": "No",
            "Partner": "Yes",
            "Dependents": "Yes",
            "tenure": 58,
            "PhoneService": "Yes",
            "MultipleLines": "Yes",
            "InternetService": "DSL",
            "OnlineSecurity": "Yes",
            "OnlineBackup": "Yes",
            "DeviceProtection": "Yes",
            "TechSupport": "Yes",
            "StreamingTV": "Yes",
            "StreamingMovies": "No",
            "Contract": "Two year",
            "PaperlessBilling": "No",
            "PaymentMethod": "Bank transfer (automatic)",
            "MonthlyCharges": 79.5,
            "TotalCharges": 4611.0,
        },
    },
    {
        "id": "mid-tenure-upgrade",
        "name": "Mid-Tenure Upgrade Candidate",
        "tagline": "Month-to-month · Fiber + Streaming · 18 mo",
        "profile": {
            "gender": "Female",
            "SeniorCitizen": "No",
            "Partner": "Yes",
            "Dependents": "No",
            "tenure": 18,
            "PhoneService": "Yes",
            "MultipleLines": "Yes",
            "InternetService": "Fiber optic",
            "OnlineSecurity": "No",
            "OnlineBackup": "Yes",
            "DeviceProtection": "No",
            "TechSupport": "No",
            "StreamingTV": "Yes",
            "StreamingMovies": "Yes",
            "Contract": "Month-to-month",
            "PaperlessBilling": "Yes",
            "PaymentMethod": "Credit card (automatic)",
            "MonthlyCharges": 102.0,
            "TotalCharges": 1836.0,
        },
    },
    {
        "id": "senior-echeck",
        "name": "Senior Single-Line E-Check",
        "tagline": "Senior · Month-to-month · Fiber · Electronic check · 11 mo",
        "profile": {
            "gender": "Male",
            "SeniorCitizen": "Yes",
            "Partner": "No",
            "Dependents": "No",
            "tenure": 11,
            "PhoneService": "Yes",
            "MultipleLines": "No",
            "InternetService": "Fiber optic",
            "OnlineSecurity": "No",
            "OnlineBackup": "No",
            "DeviceProtection": "Yes",
            "TechSupport": "No",
            "StreamingTV": "Yes",
            "StreamingMovies": "No",
            "Contract": "Month-to-month",
            "PaperlessBilling": "Yes",
            "PaymentMethod": "Electronic check",
            "MonthlyCharges": 84.5,
            "TotalCharges": 929.5,
        },
    },
]


def export_models() -> dict:
    reg = joblib.load(ROOT / "models" / "regression_pipeline.joblib")
    clf = joblib.load(ROOT / "models" / "classification_pipeline.joblib")

    pre_r = reg.named_steps["preprocessor"]
    num_pipe = pre_r.named_transformers_["num"]
    ohe_r = pre_r.named_transformers_["encoder"]
    reg_model = reg.named_steps["model"]

    pre_c = clf.named_steps["preprocessor"]
    pt = pre_c.named_transformers_["power"]
    scaler_c = pre_c.named_transformers_["scaler"]
    ohe_c = pre_c.named_transformers_["encoder"]
    clf_model = clf.named_steps["model"]

    presets_out = []
    for preset in PRESETS:
        df = pd.DataFrame([preset["profile"]])
        expected_total = float(reg.predict(df)[0])
        expected_prob = float(clf.predict_proba(df)[0][1])
        presets_out.append(
            {
                **preset,
                "expectedTotalCharges": round(expected_total, 4),
                "expectedChurnProb": round(expected_prob, 6),
            }
        )

    payload = {
        "categoricalFeatures": CATEGORICAL_COLS,
        "oheCategories": [c.tolist() for c in ohe_c.categories_],
        "regression": {
            "numericFeatures": ["tenure", "MonthlyCharges"],
            "scalerMean": num_pipe.named_steps["scaler"].mean_.tolist(),
            "scalerScale": num_pipe.named_steps["scaler"].scale_.tolist(),
            "polyPowers": num_pipe.named_steps["poly"].powers_.tolist(),
            "oheCategories": [c.tolist() for c in ohe_r.categories_],
            "coef": reg_model.coef_.tolist(),
            "intercept": float(reg_model.intercept_),
        },
        "classification": {
            "powerFeature": "TotalCharges",
            "powerLambdas": pt.lambdas_.tolist(),
            "powerScalerMean": pt._scaler.mean_.tolist(),
            "powerScalerScale": pt._scaler.scale_.tolist(),
            "numericFeatures": ["tenure", "MonthlyCharges"],
            "scalerMean": scaler_c.mean_.tolist(),
            "scalerScale": scaler_c.scale_.tolist(),
            "oheCategories": [c.tolist() for c in ohe_c.categories_],
            "coef": clf_model.coef_[0].tolist(),
            "intercept": float(clf_model.intercept_[0]),
        },
        "presets": presets_out,
    }

    (OUT_DIR / "models.json").write_text(json.dumps(payload, indent=2))
    return {"reg": reg, "clf": clf}


def export_evaluation(reg, clf) -> None:
    raw = pd.read_csv(ROOT / "data" / "raw" / "telco-customer-churn.csv")
    df = clean_telco_data(raw)
    df["SeniorCitizen"] = df["SeniorCitizen"].map({1: "Yes", 0: "No"}).fillna(df["SeniorCitizen"])

    y = (df["Churn"] == "Yes").astype(int)
    X = df.drop(columns=["Churn"])

    _, x_test, _, y_test = train_test_split(X, y, test_size=0.3, random_state=30, stratify=y)
    probs = clf.predict_proba(x_test)[:, 1]
    auc = float(roc_auc_score(y_test, probs))

    threshold_curve = []
    for t in np.round(np.arange(0.10, 0.91, 0.05), 2):
        preds = (probs >= t).astype(int)
        tn, fp, fn, tp = confusion_matrix(y_test, preds).ravel()
        threshold_curve.append(
            {
                "threshold": float(t),
                "tp": int(tp),
                "fp": int(fp),
                "tn": int(tn),
                "fn": int(fn),
                "accuracy": round(float(accuracy_score(y_test, preds)), 4),
                "precision": round(float(precision_score(y_test, preds, zero_division=0)), 4),
                "recall": round(float(recall_score(y_test, preds, zero_division=0)), 4),
                "f1": round(float(f1_score(y_test, preds, zero_division=0)), 4),
            }
        )

    # Feature importance from Logistic Regression coefficients
    pre_c = clf.named_steps["preprocessor"]
    feature_names = list(pre_c.get_feature_names_out())
    coefs = clf.named_steps["model"].coef_[0]
    clf_drivers = sorted(
        [
            {"feature": name.split("__", 1)[-1], "coef": round(float(val), 4)}
            for name, val in zip(feature_names, coefs)
        ],
        key=lambda d: abs(d["coef"]),
        reverse=True,
    )[:14]

    # Regression coefficients
    pre_r = reg.named_steps["preprocessor"]
    reg_names = list(pre_r.get_feature_names_out())
    reg_coefs = reg.named_steps["model"].coef_
    reg_drivers = sorted(
        [
            {"feature": name.split("__", 1)[-1], "coef": round(float(val), 2)}
            for name, val in zip(reg_names, reg_coefs)
        ],
        key=lambda d: abs(d["coef"]),
        reverse=True,
    )[:10]

    # Segment churn stats directly from dataset
    contract_stats = (
        df.groupby("Contract")["Churn"]
        .apply(lambda s: round(float((s == "Yes").mean() * 100), 1))
        .to_dict()
    )
    internet_stats = (
        df.groupby("InternetService")["Churn"]
        .apply(lambda s: round(float((s == "Yes").mean() * 100), 1))
        .to_dict()
    )
    payment_stats = (
        df.groupby("PaymentMethod")["Churn"]
        .apply(lambda s: round(float((s == "Yes").mean() * 100), 1))
        .to_dict()
    )

    evaluation = {
        "dataset": {
            "totalCustomers": int(len(df)),
            "churnedCustomers": int((df["Churn"] == "Yes").sum()),
            "retainedCustomers": int((df["Churn"] == "No").sum()),
            "churnRatePct": round(float((df["Churn"] == "Yes").mean() * 100), 1),
            "testSamples": int(len(y_test)),
            "testPositives": int(y_test.sum()),
            "featuresCount": 19,
            "missingTotalChargesImputed": 11,
        },
        "classificationModels": [
            {"model": "Logistic Regression", "accuracy": 0.752, "precision": 0.522, "recall": 0.797, "f1": 0.631, "aucRoc": round(auc, 4), "winner": True},
            {"model": "Decision Tree", "accuracy": 0.744, "precision": 0.513, "recall": 0.758, "f1": 0.612, "aucRoc": 0.8200, "winner": False},
            {"model": "K-Nearest Neighbors", "accuracy": 0.777, "precision": 0.586, "recall": 0.542, "f1": 0.563, "aucRoc": 0.8228, "winner": False},
            {"model": "Support Vector Machine", "accuracy": 0.793, "precision": 0.642, "recall": 0.499, "f1": 0.562, "aucRoc": 0.7930, "winner": False},
            {"model": "Dummy (Most Frequent)", "accuracy": 0.735, "precision": 0.0, "recall": 0.0, "f1": 0.0, "aucRoc": 0.5000, "winner": False},
        ],
        "regressionModels": [
            {"model": "Ridge / Lasso / ElasticNet", "featureSet": "Set A (No Interaction)", "r2": 0.9033, "rmse": 698.26, "production": False},
            {"model": "Linear Regression", "featureSet": "Set A (Production)", "r2": 0.9032, "rmse": 698.70, "production": True},
            {"model": "Linear Regression", "featureSet": "Set B (Deterministic tenure × MonthlyCharges)", "r2": 1.0000, "rmse": 0.00, "production": False},
            {"model": "Dummy Baseline", "featureSet": "Mean Baseline", "r2": 0.0000, "rmse": 2267.00, "production": False},
        ],
        "thresholdCurve": threshold_curve,
        "classificationDrivers": clf_drivers,
        "regressionDrivers": reg_drivers,
        "segments": {
            "contract": contract_stats,
            "internet": internet_stats,
            "payment": payment_stats,
        },
        "edaFindings": [
            {
                "id": "contract",
                "stat": f"{contract_stats.get('Month-to-month', 42.7)}% vs {contract_stats.get('Two year', 2.8)}%",
                "title": "Contract type is the strongest churn signal",
                "detail": "Month-to-month customers churn at over 42% compared to under 3% on two-year contracts. Converting to annual contracts is the highest-ROI retention lever.",
                "chart": "fig_churn_by_contract.png",
            },
            {
                "id": "tenure",
                "stat": "~10 mo vs ~38 mo",
                "title": "The first 12 months are critical",
                "detail": "Median tenure of churned customers is ~10 months versus ~38 months for retained customers. Onboarding in months 1–12 drives long-term retention.",
                "chart": "fig_tenure_vs_churn.png",
            },
            {
                "id": "fiber",
                "stat": f"{internet_stats.get('Fiber optic', 41.9)}% vs {internet_stats.get('No', 7.4)}%",
                "title": "Fiber optic customers churn despite paying the most",
                "detail": "Fiber optic churn (~42%) is nearly 6x higher than no-internet customers (~7.4%) and more than double DSL (~19%), pointing to service quality or pricing friction.",
                "chart": "fig_churn_by_internetservice.png",
            },
            {
                "id": "addons",
                "stat": "~15% vs ~42%",
                "title": "Security & Tech Support bundles cut churn sharply",
                "detail": "Customers with Online Security or Tech Support churn at ~15% compared to ~42% without these add-ons.",
                "chart": "fig_churn_by_onlinesecurity.png",
            },
            {
                "id": "payment",
                "stat": f"{payment_stats.get('Electronic check', 45.3)}% vs {payment_stats.get('Credit card (automatic)', 15.2)}%",
                "title": "Electronic check users churn 3x faster than auto-pay",
                "detail": "Automatic bank transfers and credit card billing correlate with dramatically lower churn than manual electronic checks.",
                "chart": "fig_churn_by_paymentmethod.png",
            },
        ],
    }

    (OUT_DIR / "evaluation.json").write_text(json.dumps(evaluation, indent=2))


def copy_figures() -> list[str]:
    copied = []
    for png in sorted((ROOT / "reports" / "figures").glob("*.png")):
        dest_name = f"fig_{png.name}"
        shutil.copy2(png, CHARTS_DIR / dest_name)
        copied.append(dest_name)
    return copied


def export_notebooks() -> None:
    nb_meta = [
        ("01_eda.ipynb", "01 · Exploratory Data Analysis", "Data quality audit, distributions, skewness, and 5 retention insights across 7,043 customers."),
        ("02_regression.ipynb", "02 · Customer Value Regression", "4-phase experiment predicting TotalCharges (R² = 0.9032) and documenting the Feature Set B analytical finding."),
        ("03_classification.ipynb", "03 · Churn Classification", "5-classifier comparison, class imbalance handling, ROC/PR curves, threshold tuning, and feature coefficients."),
    ]
    notebooks_out = []
    for filename, title, summary in nb_meta:
        path = ROOT / "notebooks" / filename
        raw = json.loads(path.read_text())
        slug = filename.replace(".ipynb", "")
        cells_out = []
        img_counter = 0

        for cell in raw.get("cells", []):
            ctype = cell.get("cell_type")
            src = "".join(cell.get("source", []))
            if not src.strip():
                continue
            outputs_out = []
            if ctype == "code":
                for out in cell.get("outputs", []):
                    otype = out.get("output_type")
                    if otype == "stream":
                        text = "".join(out.get("text", []))
                        if text.strip():
                            outputs_out.append({"type": "text", "text": text[:3000]})
                    elif otype in ("execute_result", "display_data"):
                        data = out.get("data", {})
                        if "image/png" in data:
                            img_counter += 1
                            img_name = f"nb_{slug}_{img_counter}.png"
                            b64 = data["image/png"]
                            if isinstance(b64, list):
                                b64 = "".join(b64)
                            (CHARTS_DIR / img_name).write_bytes(base64.b64decode(b64))
                            outputs_out.append({"type": "image", "src": f"/data/charts/{img_name}"})
                        elif "text/plain" in data:
                            text = "".join(data["text/plain"])
                            if text.strip() and not text.startswith("<Figure"):
                                outputs_out.append({"type": "text", "text": text[:2000]})
                    elif otype == "error":
                        ename = out.get("ename", "Error")
                        evalue = out.get("evalue", "")
                        outputs_out.append({"type": "text", "text": f"{ename}: {evalue}"})

            cells_out.append(
                {
                    "type": ctype,
                    "source": src,
                    "outputs": outputs_out,
                }
            )

        notebooks_out.append(
            {
                "id": slug,
                "filename": filename,
                "title": title,
                "summary": summary,
                "cellCount": len(cells_out),
                "imageCount": img_counter,
                "cells": cells_out,
            }
        )

    (OUT_DIR / "notebooks.json").write_text(json.dumps(notebooks_out, indent=2))


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    CHARTS_DIR.mkdir(parents=True, exist_ok=True)

    loaded = export_models()
    export_evaluation(loaded["reg"], loaded["clf"])
    figs = copy_figures()
    export_notebooks()
    print(f"Exported models.json, evaluation.json, notebooks.json, and {len(figs)} figures.")


if __name__ == "__main__":
    main()
