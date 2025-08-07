import pandas as pd
import numpy as np
import json

# Cargar el dataset
url = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/teen_phone_addiction_dataset-vr7vuMPXMpxHCLG8u6Cawqj2GW9kNl.csv"
df = pd.read_csv(url)

print("Dataset shape:", df.shape)
print("\nPrimeras filas:")
print(df.head())

print("\nInformación del dataset:")
print(df.info())

print("\nEstadísticas descriptivas:")
print(df.describe())

# Convertir columnas numéricas
numeric_columns = ['Daily_Usage_Hours', 'Sleep_Hours', 'Exercise_Hours', 
                  'Screen_Time_Before_Bed', 'Phone_Checks_Per_Day', 
                  'Apps_Used_Daily', 'Time_on_Social_Media', 'Time_on_Gaming', 
                  'Time_on_Education', 'Weekend_Usage_Hours', 'Addiction_Level']

for col in numeric_columns:
    df[col] = pd.to_numeric(df[col], errors='coerce')

# Análisis de correlaciones
correlations = df[['Daily_Usage_Hours', 'Sleep_Hours', 'Academic_Performance', 
                  'Anxiety_Level', 'Depression_Level', 'Self_Esteem', 
                  'Addiction_Level']].corr()

print("\nCorrelaciones clave:")
print(correlations)

# Análisis por género
gender_analysis = df.groupby('Gender').agg({
    'Daily_Usage_Hours': 'mean',
    'Addiction_Level': 'mean',
    'Anxiety_Level': 'mean',
    'Depression_Level': 'mean',
    'Academic_Performance': 'mean'
}).round(2)

print("\nAnálisis por género:")
print(gender_analysis)

# Análisis por nivel de adicción
df['Addiction_Category'] = pd.cut(df['Addiction_Level'], 
                                 bins=[0, 3, 6, 10], 
                                 labels=['Low', 'Medium', 'High'])

addiction_analysis = df.groupby('Addiction_Category').agg({
    'Daily_Usage_Hours': 'mean',
    'Sleep_Hours': 'mean',
    'Academic_Performance': 'mean',
    'Anxiety_Level': 'mean',
    'Depression_Level': 'mean',
    'Exercise_Hours': 'mean'
}).round(2)

print("\nAnálisis por nivel de adicción:")
print(addiction_analysis)

# Preparar datos para D3.js
data_for_d3 = {
    'overview': {
        'total_teens': len(df),
        'avg_daily_usage': float(df['Daily_Usage_Hours'].mean()),
        'avg_addiction_level': float(df['Addiction_Level'].mean()),
        'high_addiction_percent': float((df['Addiction_Level'] > 6).mean() * 100)
    },
    'gender_comparison': gender_analysis.to_dict('index'),
    'addiction_impact': addiction_analysis.to_dict('index'),
    'correlations': correlations.to_dict(),
    'raw_data': df.to_dict('records')[:100]  # Primeros 100 registros para visualización
}

# Guardar datos procesados
with open('public/data/processed_data.json', 'w') as f:
    json.dump(data_for_d3, f, indent=2, default=str)

print("\nDatos procesados y guardados en processed_data.json")
