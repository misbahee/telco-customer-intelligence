import os
import joblib
import pandas as pd


# Load Models (runs once when the application starts)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

REGRESSION_MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "regression_pipeline.joblib"
)

CLASSIFICATION_MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "classification_pipeline.joblib"
)

regression_model = joblib.load(REGRESSION_MODEL_PATH)
classification_model = joblib.load(CLASSIFICATION_MODEL_PATH)


# Prediction Functions


def predict_total_charges(customer_df: pd.DataFrame) -> float:
    """
    Predict accumulated TotalCharges.
    """

    prediction = regression_model.predict(customer_df)[0]

    return float(prediction)


def predict_churn(customer_df: pd.DataFrame):

    churn_probability = classification_model.predict_proba(customer_df)[0][1]
    
    #  Apply a custom threshold manually (e.g., 0.40) instead of the default 0.5
    CUSTOM_THRESHOLD = 0.40
    churn_label = "Yes" if churn_probability >= CUSTOM_THRESHOLD else "No"
    
    return churn_label, float(churn_probability)


# Business Logic

def assign_risk_tier(probability: float) -> str:

    if probability >= 0.70:
        return "High"

    elif probability >= 0.30:
        return "Medium"

    return "Low"


def estimate_future_value(total_charges: float,
                          monthly_charges: float,
                          churn_probability: float) -> float:
    """
    Simple business heuristic.

    This is NOT a true CLV model.
    It estimates additional customer value
    using churn probability.
    """

    remaining_months = 1 / max(churn_probability, 0.05)

    estimated_value = total_charges + (
        monthly_charges * remaining_months
    )

    return round(estimated_value, 2)


def recommend_action(risk_tier: str,
                     estimated_value: float) -> str:

    if risk_tier == "High" and estimated_value > 5000:
        return "Offer premium retention package."

    if risk_tier == "High":
        return "Provide targeted retention discount."

    if risk_tier == "Medium":
        return "Monitor customer and send engagement offers."

    return "Customer is healthy. Continue loyalty programme."



# Main Function


def analyze_customer(customer_df: pd.DataFrame):

    predicted_total = predict_total_charges(customer_df)

    churn_label, churn_probability = predict_churn(customer_df)

    risk = assign_risk_tier(churn_probability)

    estimated_value = estimate_future_value(
        total_charges=predicted_total,
        monthly_charges=customer_df["MonthlyCharges"].iloc[0],
        churn_probability=churn_probability
    )

    recommendation = recommend_action(
        risk,
        estimated_value
    )

    return (
    round(predicted_total, 2),
    str(churn_label),
    round(churn_probability, 3),
    risk,
    estimated_value,
    recommendation
    )
