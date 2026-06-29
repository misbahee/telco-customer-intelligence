import pandas as pd

def clean_telco_data(df):
    
    df = df.copy()

    df['TotalCharges'] = pd.to_numeric(
        df['TotalCharges'],
        errors='coerce'
    )

    df['TotalCharges'] = df['TotalCharges'].fillna(0)
    df=df.drop(columns=['customerID'])

    return df
