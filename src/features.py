import pandas as pd

def convert_to_bins(val):
    if val <= 12:
        return '0-12'
    elif val <= 24:
        return '13-24'
    elif val <= 48:
        return '25-48'
    elif val <= 60:
        return '49-60'
    else:
        return '61-72'

def create_features(df):
    df = df.copy()
    
    df['tenure_group'] = df['tenure'].map(convert_to_bins)
    
    return df


