# 📡 Telco Customer Intelligence Platform

> **Predict customer lifetime value and churn risk using machine learning — deployed as a zero-backend React + TypeScript analytics studio and Gradio app.**

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat&logo=python&logoColor=white)](https://python.org)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-1.3+-F7931E?style=flat&logo=scikit-learn&logoColor=white)](https://scikit-learn.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![Vercel](https://img.shields.io/badge/Vercel-churn.centagon.in-000000?style=flat&logo=vercel&logoColor=white)](https://churn.centagon.in)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat)](LICENSE)

<br>

**🔗 [Try the Interactive Web Studio →](https://churn.centagon.in)** (Vercel preview: [web-six-taupe-90.vercel.app](https://web-six-taupe-90.vercel.app)) · **[Gradio Space →](https://huggingface.co/spaces/misbahee/telco-customer-intelligence)**

<br>

---

## The Business Problem

A telecom company loses **26.5% of its customers every year**.

Acquiring a new customer costs **5–10× more** than retaining an existing one. But retention budgets are limited — the company cannot afford to target everyone. They need to know:

1. **Which customers are likely to leave?** — so retention teams can intervene early
2. **How much is each customer worth?** — so the intervention budget matches the revenue at stake

This project builds two ML models that answer both questions from a customer profile alone, and serves them through a live web application.

<br>

---

## Screenshots"

### Application
![Application](assets/home.png)

### Prediction Output
![Prediction](assets/prediction.png)

### EDA — Churn by Contract Type
![EDA](assets/eda.png)

### Model Evaluation — Confusion Matrices
![Confusion Matrix](assets/confusion_matrix.png)


<br>

---

## Live Demo

Enter any customer profile and get an instant prediction:

| What you enter | What you get back |
|---|---|
| 19 customer attributes | Churn prediction (Yes / No) |
| Demographics, services, billing | Churn probability (%) |
| | Risk tier (Low / Medium / High) |
| | Expected lifetime value ($) |
| | Actionable business recommendation |

**[→ Open the app](https://huggingface.co/spaces/misbahee/telco-customer-intelligence)**

<br>

---

## Architecture

```
                        User
                          │
                          ▼
               ┌─────────────────────┐
               │   Gradio Web App    │
               │      (app.py)       |
               └─────────┬───────────┘
                         │
                         ▼
               ┌─────────────────────┐
               │    business.py      │
               │  (Business Logic)   │
               └────────┬────────────┘
                        │
           ┌────────────┴────────────┐
           │                         │
           ▼                         ▼
┌─────────────────────┐   ┌─────────────────────┐
│  Regression Model   │   │ Classification Model │
│  regression_        │   │ classification_      │
│  pipeline.joblib    │   │ pipeline.joblib      │
│                     │   │                      │
│  Predicts           │   │  Predicts            │
│  TotalCharges       │   │  Churn (Yes/No)      │
│  (Lifetime Value)   │   │  + Probability       │
└─────────┬───────────┘   └──────────┬───────────┘
           │                          │
           └────────────┬─────────────┘
                        │
                        ▼
           ┌─────────────────────────────┐
           │      Customer Analysis      │
           │                             │
           │  Value • Churn • Risk Tier  │
           │      • Recommendation       │
           └─────────────────────────────┘
```

Both models are exported as complete **Scikit-learn Pipelines** — preprocessing, encoding, scaling, and model inference bundled in a single object. Training and inference apply identical transformations with no risk of leakage.

<br>

---

## Project Structure

```
telco-churn-ml/
│
├── assets/                                 # Screenshots for README
│   ├── home.png
│   ├── prediction.png
│   ├── eda.png
│   └── confusion_matrix.png
│
├── data/
│   └── raw/
│       └── telco-customer-churn.csv        # IBM Telco dataset (Kaggle)
│
├── notebooks/
│   ├── 01_eda.ipynb                        # Exploratory data analysis
│   ├── 02_regression.ipynb                 # TotalCharges prediction
│   └── 03_classification.ipynb             # Churn prediction
│
├── src/
│   ├── preprocessing.py                    # clean_telco_data()
│   ├── features.py                         # create_features()
│   └── business.py                         # analyze_customer()
│
├── models/
│   ├── regression_pipeline.joblib          # Saved regression pipeline
│   └── classification_pipeline.joblib      # Saved classification pipeline
│
├── reports/
│   └── figures/                            # All EDA and model plots
│
├── app/
│   └── app.py                              # Gradio web app
│
├── requirements.txt
└── README.md
```

<br>

---

## Business Layer

A key engineering decision in this project is the separation of ML inference from business logic. `src/business.py` sits between the app and the models — it takes raw predictions and translates them into business outputs:

```
Regression Pipeline
        │
        ▼
Predict TotalCharges
(Customer Lifetime Value)
        │
        ▼
Classification Pipeline
        │
        ▼
Predict Churn Probability
        │
        ▼
Risk Assessment
Low < 30%  │  Medium 30–60%  │  High > 60%
        │
        ▼
Estimated Future Value
(Lifetime value × retention probability)
        │
        ▼
Business Recommendation
(Context-aware action based on risk + contract + tenure)
```

This design keeps the Gradio app clean — it only handles UI. The business logic is testable, reusable, and independent of the interface.

<br>

---

## The Two Models

### Model 1 — Customer Lifetime Value (Regression)

**Target:** `TotalCharges` — total amount a customer has paid, used as a proxy for lifetime value.

**Approach:** Four-phase experiment comparing models across two feature sets.

| Phase | Question | Models Tested |
|---|---|---|
| 1 — Baseline | Does linear regression beat guessing? | Dummy, Linear Regression |
| 2 — Regularization | Does regularization improve performance? | Ridge, Lasso, ElasticNet |
| 3 — Feature Engineering | Do interaction terms help? | All models + `tenure × MonthlyCharges` |
| 4 — Diagnostics | How does the winner behave? | Residuals, learning curve, coefficients |

**Results:**

| Model | Feature Set | Test R² | Test RMSE |
|---|---|---|---|
| Dummy baseline | — | 0.00 | — |
| Linear Regression | A | 0.9032 | \$698.70 |
| Ridge / Lasso / ElasticNet | A | 0.9033 | \$698.26 |
| Linear Regression | B | 1.0000 | $0.00 |

> ⚠️ **On the Phase 3 result:** R² = 1.0 is an analytical finding, not a modelling achievement. The Telco dataset defines `TotalCharges ≈ tenure × MonthlyCharges`, making the engineered interaction term near-identical to the target. This was discovered through the experiment and documented deliberately. **The production model uses Feature Set A (R² = 0.90)** — predicting lifetime value from customer attributes alone, without the deterministic relationship.

---

### Model 2 — Churn Prediction (Classification)

**Target:** `Churn` (Yes / No) — binary prediction of whether a customer will leave.

**Why F1 and not accuracy?** The dataset is imbalanced — 73.5% of customers don't churn. A model that always predicts "No churn" achieves 73.5% accuracy and catches zero churners. We optimise for **Recall** (catching churners) and **F1** (balanced view of precision and recall).

**Models compared:**

| Model | Test Accuracy | Test Precision | Test Recall | Test F1 | AUC-ROC |
|---|---|---|---|---|---|
| Dummy (most frequent) | 73.5% | 0.00% | 0.00% | 0.00% | 0.5000 |
| Logistic Regression | 75.2% | 52.2% | 79.7% | 63.1% | 0.8392 |
| KNN | 77.7% | 58.6% | 54.2% | 56.3% | 0.8228 |
| Decision Tree | 74.4% | 51.3% | 75.8% | 61.2% | 0.8200 |
| SVM | 79.3% | 64.2% | 49.9% | 56.2% | 0.7930 |
| **Winner** | **Logistic Regression** | **52.2%** | **79.7%** | **63.1%** | **0.8392** |


**Threshold analysis:** The default 0.5 classification threshold is rarely optimal for imbalanced problems. We analyse the precision-recall tradeoff across thresholds 0.1–0.9 to find the cutoff that best fits the business cost of a missed churner vs a false alarm.

<br>

---

## ML Pipeline Engineering

Both models are saved as complete Scikit-learn `Pipeline` objects:

```python
Pipeline([
    ('preprocessor', ColumnTransformer([
        ('power',   PowerTransformer(),   cols_to_transform),
        ('scaler',  StandardScaler(),     numeric_cols),
        ('encoder', OneHotEncoder(...),   categorical_cols)
    ])),
    ('model', BestModel(...))
])
```

**Why this matters:**
- Preprocessing and model inference are bundled in a single `.predict()` call
- No risk of applying different scaling at training vs inference time
- The pipeline can be serialised, versioned, and deployed as a single artifact
- Adding a new model is a one-line swap — the preprocessing layer never changes

<br>

---

## Key Findings from EDA

Five insights that shaped every modelling decision:

**1. Contract type is the strongest churn signal**
Month-to-month customers churn at **42%** vs **3%** for two-year contract customers. A single contract upgrade can cut churn risk by 93%.

**2. The first 12 months are critical**
Median tenure of churned customers is **~10 months** vs **~38 months** for retained customers. New customer onboarding is the highest-ROI retention investment.

**3. Fiber optic customers are churning despite paying the most**
Fiber optic churn rate (**~42%**) is 6× higher than customers with no internet (**~7%**). This signals a product satisfaction problem, not a pricing one.

**4. Add-on services dramatically reduce churn**
Customers with Online Security or Tech Support churn at **~15%** vs **~42%** without. Proactively bundling these services is a low-cost retention lever.

**5. Electronic check users churn at 3× the rate of auto-pay users**
Payment method acts as a proxy for customer commitment. Moving customers to automatic payments correlates with significantly higher retention.

<br>

---

## Data Quality Decisions

The Telco dataset contains deliberate messiness — every decision is documented transparently:

| Issue | What we found | Decision |
|---|---|---|
| `TotalCharges` stored as string | Blank strings for `tenure = 0` customers | Convert with `pd.to_numeric(errors='coerce')` |
| 11 missing `TotalCharges` values | All have `tenure = 0` — brand-new customers | Impute with `0` (logically correct, documented in notebook) |
| `SeniorCitizen` encoded as 0/1 | Inconsistent with other Yes/No columns | Converted to `"Yes"`/`"No"` in `clean_telco_data()` |
| Class imbalance (26.5% churn) | Accuracy is a misleading metric | Use `class_weight='balanced'` + F1/Recall/AUC-ROC |

<br>

---

## How to Run Locally

**1. Clone the repo**
```bash
git clone https://github.com/misbahtv/telco-customer-intelligence.git
cd telco-customer-intelligence
```

**2. Install dependencies**
```bash
pip install -r requirements.txt
```

**3. Download the dataset**

Get [Telco Customer Churn](https://www.kaggle.com/datasets/blastchar/telco-customer-churn) from Kaggle and place it at:
```
data/raw/telco-customer-churn.csv
```

**4. Run the notebooks in order**
```bash
jupyter notebook notebooks/01_eda.ipynb
jupyter notebook notebooks/02_regression.ipynb
jupyter notebook notebooks/03_classification.ipynb
```

**5. Launch the app**
```bash
python app/app.py
```
Open `http://localhost:7860` in your browser.

<br>

---

## Tech Stack

| Layer | Tools |
|---|---|
| Data manipulation | `pandas`, `numpy` |
| Visualisation | `matplotlib`, `seaborn` |
| Machine learning | `scikit-learn` |
| Web app | `gradio` |
| Model persistence | `joblib` |
| Experiment tracking | `mlflow` |
| Deployment | Hugging Face Spaces |

<br>

---

## Business Recommendations

Based on model findings, three actions with the highest retention ROI:

**→ Convert month-to-month customers to annual contracts**
Offer a 10–15% discount to switch. This single action could reduce churn from 42% to under 10% in that segment — the highest-leverage retention move available.

**→ Build a 90-day onboarding programme for new customers**
The first year is the highest-risk period. Proactive check-ins, free add-on trials, and early engagement in months 1–3 would significantly improve long-term retention.

**→ Investigate Fiber optic service quality**
The highest-paying customers are churning at the highest rate. Retention offers cannot fix a product problem — this needs investigation at the infrastructure or pricing level before spending on campaigns.

<br>

---

## Notebooks

| Notebook | Description |
|---|---|
| [`01_eda.ipynb`](notebooks/01_eda.ipynb) | Full exploratory analysis — data quality, distributions, churn patterns, key findings |
| [`02_regression.ipynb`](notebooks/02_regression.ipynb) | TotalCharges prediction — baseline → regularization → feature engineering → diagnostics |
| [`03_classification.ipynb`](notebooks/03_classification.ipynb) | Churn prediction — 4 classifiers, imbalance handling, threshold analysis, feature importance |

<br>

---

## Web Portfolio Studio (`web/`)

A zero-backend **React + TypeScript + Vite + Tailwind CSS** analytics studio deployed at [`churn.centagon.in`](https://churn.centagon.in):

- **Client-side Dual-Model Inference (`web/src/lib/telcoInference.ts`)**: Runs both `regression_pipeline.joblib` (StandardScaler + PolynomialFeatures + OneHotEncoder + LinearRegression) and `classification_pipeline.joblib` (Yeo-Johnson PowerTransformer + StandardScaler + OneHotEncoder + LogisticRegression) directly in the browser from `web/public/data/models.json`.
- **Multi-View Workspace**: Includes `01 Live Simulator` (archetype presets, 19-feature workbench, live threshold slider, CLV & retention recommendation), `02 Dual-Model Lab` (leaderboards, live test-set confusion matrix, feature coefficients), `03 EDA & Insights` (5 findings + 21-figure gallery), and `04 Notebooks` (inline viewer for all 3 Jupyter notebooks).
- **Re-export artifacts**:
  ```bash
  python scripts/export_web_artifacts.py
  cd web && pnpm install && pnpm run build
  ```

<br>

---

## Author

**Misbah T V**

Built as part of an intensive self-directed ML curriculum covering Python, machine learning, and end-to-end deployment.

[![GitHub](https://img.shields.io/badge/GitHub-misbahee-181717?style=flat&logo=github)](https://github.com/misbahee)

<br>

---

*Dataset: [IBM Telco Customer Churn](https://www.kaggle.com/datasets/blastchar/telco-customer-churn) via Kaggle · License: MIT*
