#!/usr/bin/env python3
"""
One-time backfill: forces re-ingestion of daily FRED series from 2025-09-01 onward.
Run once to plug the gap left by the global-min_date bug.
"""
import os
import requests
import pandas as pd
from datetime import datetime, timedelta
from google.cloud import bigquery
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

# Config
PROJECT_ID = os.getenv("GCP_PROJECT", "faang-stock-analytics")
DATASET_ID = os.getenv("GCP_DATASET", "faang_dataset")
TABLE_ID    = os.getenv("FRED_TABLE", "fred_data")
FRED_API_KEY = os.getenv("FRED_API_KEY", "b540d9320fac43b3d3679273c32f8bb3")
FRED_BASE_URL = "https://api.stlouisfed.org/fred/series/observations"

table_ref = f"{PROJECT_ID}.{DATASET_ID}.{TABLE_ID}"
client = bigquery.Client(project=PROJECT_ID)

# Only the daily/weekly series that have the gap
SERIES_TO_BACKFILL = {
    "DFF":    {"name": "Federal Funds Rate",   "frequency": "Daily",  "units": "Percent"},
    "DGS10":  {"name": "10-Year Treasury Rate","frequency": "Daily",  "units": "Percent"},
    "VIXCLS": {"name": "VIX Volatility Index", "frequency": "Daily",  "units": "Index"},
}

FORCE_START_DATE = "2025-09-01"   # Overlap to ensure clean handoff


def fetch_series(series_id: str, info: dict, start_date: str) -> pd.DataFrame:
    params = {
        "series_id":        series_id,
        "api_key":          FRED_API_KEY,
        "file_type":        "json",
        "observation_start": start_date,
        "sort_order":       "asc",
    }
    resp = requests.get(FRED_BASE_URL, params=params, timeout=30)
    resp.raise_for_status()
    data = resp.json()
    observations = data.get("observations", [])
    rows = []
    for obs in observations:
        val_str = obs.get("value", ".")
        if val_str == ".":
            continue
        rows.append({
            "series_id":        series_id,
            "series_name":      info["name"],
            "observation_date": obs["date"],
            "value":            float(val_str),
            "frequency":        info["frequency"],
            "units":            info["units"],
            "ingested_at":      datetime.utcnow().isoformat(),
        })
    df = pd.DataFrame(rows)
    if not df.empty:
        df["observation_date"] = pd.to_datetime(df["observation_date"]).dt.date
        df["ingested_at"]      = pd.to_datetime(df["ingested_at"])
    logger.info(f"  Fetched {len(df)} rows for {series_id} from FRED")
    return df


def delete_range(series_id: str, start_date) -> None:
    query = f"""
        DELETE FROM `{table_ref}`
        WHERE series_id = @sid
          AND observation_date >= @min_date
    """
    job_config = bigquery.QueryJobConfig(query_parameters=[
        bigquery.ScalarQueryParameter("sid",      "STRING", series_id),
        bigquery.ScalarQueryParameter("min_date", "DATE",   start_date),
    ])
    logger.info(f"  Deleting {series_id} rows >= {start_date} from BigQuery...")
    client.query(query, job_config=job_config).result()
    logger.info(f"  Delete complete for {series_id}")


def load_to_bq(df: pd.DataFrame) -> None:
    load_config = bigquery.LoadJobConfig(
        write_disposition=bigquery.WriteDisposition.WRITE_APPEND,
        schema=[
            bigquery.SchemaField("series_id",        "STRING"),
            bigquery.SchemaField("series_name",      "STRING"),
            bigquery.SchemaField("observation_date", "DATE"),
            bigquery.SchemaField("value",            "FLOAT64"),
            bigquery.SchemaField("frequency",        "STRING"),
            bigquery.SchemaField("units",            "STRING"),
            bigquery.SchemaField("ingested_at",      "TIMESTAMP"),
        ],
    )
    job = client.load_table_from_dataframe(df, table_ref, job_config=load_config)
    job.result()
    logger.info(f"  Loaded {len(df)} rows into {table_ref}")


def main():
    logger.info(f"=== FRED Backfill starting from {FORCE_START_DATE} ===")
    import datetime as dt
    start_date_obj = dt.date.fromisoformat(FORCE_START_DATE)

    for series_id, info in SERIES_TO_BACKFILL.items():
        logger.info(f"\n--- Processing {series_id}: {info['name']} ---")
        df = fetch_series(series_id, info, FORCE_START_DATE)
        if df.empty:
            logger.warning(f"  No data returned for {series_id}, skipping")
            continue
        delete_range(series_id, start_date_obj)
        load_to_bq(df)
        logger.info(f"  {series_id} backfilled: latest = {df['observation_date'].max()}")

    logger.info("\n=== Backfill complete! ===")


if __name__ == "__main__":
    main()
