import sys
import os
import pandas as pd
import gradio as gr

sys.path.append(os.path.abspath(".."))

from src.business import analyze_customer

CUSTOM_CSS = """
body{
    font-family:Arial, Helvetica, sans-serif;
}

.gradio-container{
    max-width:1400px !important;
}

h1{
    text-align:center;
}

.section{
    border-radius:12px;
    padding:15px;
    background:#f8f9fa;
    border:1px solid #dddddd;
}

.result-box{
    border-radius:10px;
    padding:12px;
    background:white;
    border:1px solid #cccccc;
}

.footer{
    text-align:center;
    color:gray;
    font-size:14px;
}
"""


def predict_customer(
    gender,
    senior_citizen,
    partner,
    dependents,
    tenure,
    phone_service,
    multiple_lines,
    internet_service,
    online_security,
    online_backup,
    device_protection,
    tech_support,
    streaming_tv,
    streaming_movies,
    contract,
    paperless_billing,
    payment_method,
    monthly_charges,
    total_charges
):

    customer = pd.DataFrame([{
        "gender": gender,
        "SeniorCitizen":senior_citizen,
        "Partner": partner,
        "Dependents": dependents,
        "tenure": tenure,
        "PhoneService": phone_service,
        "MultipleLines": multiple_lines,
        "InternetService": internet_service,
        "OnlineSecurity": online_security,
        "OnlineBackup": online_backup,
        "DeviceProtection": device_protection,
        "TechSupport": tech_support,
        "StreamingTV": streaming_tv,
        "StreamingMovies": streaming_movies,
        "Contract": contract,
        "PaperlessBilling": paperless_billing,
        "PaymentMethod": payment_method,
        "MonthlyCharges": monthly_charges,
        "TotalCharges": total_charges
    }])

    (
        predicted_total,
        churn,
        probability,
        risk,
        future_value,
        recommendation
    ) = analyze_customer(customer)

    probability    = f"{probability * 100:.2f}%"
    predicted_total = f"$ {predicted_total:,.2f}"
    future_value   = f"$ {future_value:,.2f}"

    return (
        predicted_total,
        churn,
        probability,
        risk,
        future_value,
        recommendation
    )


def load_sample_customer():
    """Return a high-risk sample customer for demonstration."""
    return (
        "Male",       # gender
        "No",         # senior_citizen
        "No",         # partner
        "No",         # dependents
        5,            # tenure — new customer, high risk
        "Yes",        # phone_service
        "No",         # multiple_lines
        "Fiber optic",# internet_service — highest churn segment
        "No",         # online_security
        "No",         # online_backup
        "No",         # device_protection
        "No",         # tech_support
        "No",         # streaming_tv
        "No",         # streaming_movies
        "Month-to-month", # contract — highest churn contract type
        "Yes",        # paperless_billing
        "Electronic check", # payment_method — highest churn payment type
        95.0,         # monthly_charges
        475.0,        # total_charges
    )



with gr.Blocks(
    title="Telco Customer Intelligence Platform",
    css=CUSTOM_CSS
) as demo:

    gr.Markdown("""
# Telco Customer Intelligence Platform

### Machine Learning Powered Customer Analytics

Estimate customer value and predict churn risk using trained machine learning models.
""")

    with gr.Row():

        # ==========================
        # Customer Profile
        # ==========================

        with gr.Column():

            gr.Markdown("### Customer Profile")

            gender = gr.Dropdown(
                ["Male", "Female"],
                value="Male",
                label="Gender"
            )

            senior_citizen = gr.Dropdown(
                ["No", "Yes"],
                value="No",
                label="Senior Citizen"
            )

            partner = gr.Dropdown(
                ["Yes", "No"],
                value="Yes",
                label="Partner"
            )

            dependents = gr.Dropdown(
                ["Yes", "No"],
                value="No",
                label="Dependents"
            )

            tenure = gr.Slider(
                minimum=0,
                maximum=72,
                value=24,
                step=1,
                label="Tenure (Months)"
            )

        # ==========================
        # Services
        # ==========================

        with gr.Column():

            gr.Markdown("### Services")

            phone_service = gr.Dropdown(
                ["Yes", "No"],
                value="Yes",
                label="Phone Service"
            )

            multiple_lines = gr.Dropdown(
                ["Yes", "No", "No phone service"],
                value="No",
                label="Multiple Lines"
            )

            internet_service = gr.Dropdown(
                ["DSL", "Fiber optic", "No"],
                value="Fiber optic",
                label="Internet Service"
            )

            online_security = gr.Dropdown(
                ["Yes", "No", "No internet service"],
                value="No",
                label="Online Security"
            )

            online_backup = gr.Dropdown(
                ["Yes", "No", "No internet service"],
                value="Yes",
                label="Online Backup"
            )

            device_protection = gr.Dropdown(
                ["Yes", "No", "No internet service"],
                value="Yes",
                label="Device Protection"
            )

            tech_support = gr.Dropdown(
                ["Yes", "No", "No internet service"],
                value="No",
                label="Tech Support"
            )

            streaming_tv = gr.Dropdown(
                ["Yes", "No", "No internet service"],
                value="Yes",
                label="Streaming TV"
            )

            streaming_movies = gr.Dropdown(
                ["Yes", "No", "No internet service"],
                value="Yes",
                label="Streaming Movies"
            )

        # ==========================
        # Billing
        # ==========================

        with gr.Column():

            gr.Markdown("### Billing")

            contract = gr.Dropdown(
                ["Month-to-month", "One year", "Two year"],
                value="Month-to-month",
                label="Contract"
            )

            paperless_billing = gr.Dropdown(
                ["Yes", "No"],
                value="Yes",
                label="Paperless Billing"
            )

            payment_method = gr.Dropdown(
                [
                    "Electronic check",
                    "Mailed check",
                    "Bank transfer (automatic)",
                    "Credit card (automatic)"
                ],
                value="Electronic check",
                label="Payment Method"
            )

            monthly_charges = gr.Number(
                value=89.5,
                minimum=0,
                label="Monthly Charges ($)"
            )

            total_charges = gr.Number(
                value=2150,
                minimum=0,
                label="Current Total Charges ($)"
            )

    gr.Markdown("---")

    with gr.Row():

        sample_btn = gr.Button(
            "Load Sample Customer",
            variant="secondary"
        )

        analyze_btn = gr.Button(
            "Analyze Customer",
            variant="primary"
        )

    gr.Markdown("---")


    gr.Markdown("## Customer Analysis Report")

    with gr.Row():

        predicted_total_output = gr.Textbox(
            label="Expected Customer Value",
            interactive=False
        )

        churn_output = gr.Textbox(
            label="Predicted Churn",
            interactive=False
        )

    with gr.Row():

        probability_output = gr.Textbox(
            label="Churn Probability",
            interactive=False
        )

        risk_output = gr.Textbox(
            label="Risk Tier",
            interactive=False
        )

    with gr.Row():

        future_value_output = gr.Textbox(
            label="Estimated Lifetime Value",
            interactive=False
        )

        gr.Textbox(
            label="",
            interactive=False,
            visible=False  
        )

    gr.Markdown("### Business Recommendation")

    recommendation_output = gr.Textbox(
        lines=4,
        interactive=False,
        show_label=False
    )

    # Fix 2: wire sample_btn to load_sample_customer
    sample_btn.click(
        fn=load_sample_customer,
        inputs=[],
        outputs=[
            gender,
            senior_citizen,
            partner,
            dependents,
            tenure,
            phone_service,
            multiple_lines,
            internet_service,
            online_security,
            online_backup,
            device_protection,
            tech_support,
            streaming_tv,
            streaming_movies,
            contract,
            paperless_billing,
            payment_method,
            monthly_charges,
            total_charges,
        ]
    )

    analyze_btn.click(
        fn=predict_customer,

        inputs=[
            gender,
            senior_citizen,
            partner,
            dependents,
            tenure,
            phone_service,
            multiple_lines,
            internet_service,
            online_security,
            online_backup,
            device_protection,
            tech_support,
            streaming_tv,
            streaming_movies,
            contract,
            paperless_billing,
            payment_method,
            monthly_charges,
            total_charges
        ],

        outputs=[
            predicted_total_output,
            churn_output,
            probability_output,
            risk_output,
            future_value_output,
            recommendation_output
        ]
    )


if __name__ == "__main__":
    demo.launch()
