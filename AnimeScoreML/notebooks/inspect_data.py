import pandas as pd
import numpy as np

def inspect_dataset(file_path):
    df = pd.read_csv(file_path)
    
    report = {
        "rows": df.shape[0],
        "columns": df.shape[1],
        "columns_list": list(df.columns),
        "missing_values": df.isnull().sum().to_dict(),
        "data_types": df.dtypes.apply(lambda x: x.name).to_dict(),
    }
    
    print("--- Отчёт о датасете ---")
    print(f"Размер: {report['rows']} строк, {report['columns']} столбцов")
    print("\nПервые 5 строк:")
    print(df.head())
    print("\nТипы данных и пропуски:")
    for col in df.columns:
        print(f"{col}: {report['data_types'][col]}, пропусков: {report['missing_values'][col]}")
    
    return df

df = inspect_dataset('data/Anime.csv')
