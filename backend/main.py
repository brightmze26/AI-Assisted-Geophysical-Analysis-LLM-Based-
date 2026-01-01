from fastapi import FastAPI, UploadFile
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
import numpy as np

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze")
async def analyze(file: UploadFile):

    df = pd.read_csv(file.file)

    # Konversi numerik 
    for col in df.columns:
        df[col] = pd.to_numeric(df[col].astype(str).str.replace(",", ".").str.strip(),
                                errors="ignore")

    numeric_cols = df.select_dtypes(include=["float64", "int64"]).columns.tolist()

    # Statistik umum
    stats = df.describe(include="all").to_dict()

    # ===========================================
    # 2. DETEKSI KOLOM-KOLOM PENTING
    # ===========================================
    def find_column(possible_names):
        for col in df.columns:
            for key in possible_names:
                if key.lower() in col.lower():
                    return col
        return None

    col_anomali = find_column(["anomali", "anomaly"])
    col_field = find_column(["field", "bacaan"])
    col_base = find_column(["base"])
    col_koreksi = find_column(["koreksi"])
    col_utm_x = find_column(["utm", "x"])
    col_utm_y = find_column(["utm", "y"])
    col_jarak = find_column(["jarak", "distance"])
    col_elev = find_column(["elev"])

    # ============================
    # 3. ANALISIS TEKNIS
    # ============================
    summary = {}

    if col_anomali:
        df[col_anomali] = pd.to_numeric(
            df[col_anomali].astype(str).str.replace(",", ".").str.strip(), errors="coerce"
        )

        summary["anomali_max"] = float(df[col_anomali].max())
        summary["anomali_min"] = float(df[col_anomali].min())
        summary["anomali_mean"] = float(df[col_anomali].mean())
        summary["anomali_std"] = float(df[col_anomali].std())

        max_idx = df[col_anomali].idxmax()
        min_idx = df[col_anomali].idxmin()

        summary["puncak_anomali_pos"] = {
            "index": int(max_idx),
            "value": float(df[col_anomali].max()),
        }

        summary["lembah_anomali_pos"] = {
            "index": int(min_idx),
            "value": float(df[col_anomali].min()),
        }

    # ============================
    # 4. PROMPT KE LLM
    # ============================
    prompt = f"""
Anda adalah ahli geofisika dengan pengalaman 20 tahun dalam interpretasi data geomagnetik.
Berikan interpretasi profesional berdasarkan data berikut:

=== INFORMASI DATASET ===
Jumlah total data: {len(df)}
Kolom numerik: {numeric_cols}

=== STATISTIK UMUM ===
{stats}

=== DETEKSI KOLOM PENTING ===
Kolom Anomali: {col_anomali}
Kolom Field: {col_field}
Kolom Base: {col_base}
Kolom Koreksi Harian: {col_koreksi}
Kolom UTM X: {col_utm_x}
Kolom UTM Y: {col_utm_y}
Kolom Jarak Lintasan: {col_jarak}
Kolom Elevasi: {col_elev}

=== RINGKASAN ANOMALI (Jika ada) ===
{summary}

=== TUGAS ANDA ===
Berikan interpretasi teknis dan profesional seperti laporan survei magnetik:

1. Jelaskan pola umum anomali magnetik.
2. Identifikasi zona anomali tinggi dan rendah serta kemungkinan penyebab geologi.
3. Evaluasi apakah data menunjukkan indikasi:
   - intrusi diabas / batuan mafik
   - sesar atau patahan
   - kontak litologi
   - mineralisasi Fe/Magnetite
4. Jelaskan hubungan anomali dengan posisi lintasan (jarak atau UTM).
5. Jelaskan relevansi koreksi harian dan base station (jika ada).
6. Analisis pengaruh elevasi terhadap variasi medan magnet.
7. Berikan rekomendasi survei lanjutan (geolistrik, gravity, pemanjangan lintasan, dll.)
8. Gunakan bahasa teknis, ringkas, dan profesional seperti laporan geofisika eksplorasi.

Berikan jawaban dalam bahasa Indonesia.
"""

    completion = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
    )

    interpretation = completion.choices[0].message.content

    return {
        "detected_columns": {
            "anomali": col_anomali,
            "field": col_field,
            "base": col_base,
            "koreksi": col_koreksi,
            "utm_x": col_utm_x,
            "utm_y": col_utm_y,
            "jarak": col_jarak,
            "elev": col_elev,
        },
        "statistics": stats,
        "summary": summary,
        "interpretation": interpretation
    }
