#!/bin/bash
set -e

# Ensure we are executing from the script's directory
cd "$(dirname "$0")"

# Configuration
# prioritized env var (from CI) or fallback to gcloud config (local)
PROJECT_ID=${PROJECT_ID:-$(gcloud config get-value project)}
REGION="us-central1"
REPO_NAME="faang-repo"
IMAGE_NAME="faang-backend"
SERVICE_NAME="faang-api"
IMAGE_URI="$REGION-docker.pkg.dev/$PROJECT_ID/$REPO_NAME/$IMAGE_NAME:latest"

echo "Using Project DB: $PROJECT_ID"

# 1. Enable Services
# echo "Enabling Services..."
# gcloud services enable run.googleapis.com cloudscheduler.googleapis.com artifactregistry.googleapis.com

# 2. Create Artifact Registry if not exists
if ! gcloud artifacts repositories describe $REPO_NAME --location=$REGION --project=$PROJECT_ID; then
    gcloud artifacts repositories create $REPO_NAME --repository-format=docker --location=$REGION --description="Docker repository for FAANG app" --project=$PROJECT_ID
fi

# 3. Build and Push Image
echo "Building and Pushing Docker Image..."
# Build from 'backend' directory context (where Dockerfile is)
gcloud builds submit --tag $IMAGE_URI . --project=$PROJECT_ID

# 4. Deploy API Service
echo "Deploying API Service..."
gcloud run deploy $SERVICE_NAME \
    --image $IMAGE_URI \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --set-env-vars GCP_PROJECT=$PROJECT_ID,DATASET=faang_dataset,GOLD_TABLE=gold,OPENAI_API_KEY=$OPENAI_API_KEY,NEWS_API_KEY=$NEWS_API_KEY \
    --memory 512Mi \
    --project=$PROJECT_ID

# 5. Deploy ETL Jobs
echo "Deploying ETL Jobs..."

# Bronze ETL
gcloud run jobs deploy bronze-etl-job \
    --image $IMAGE_URI \
    --region $REGION \
    --command python \
    --args etl/bronze_etl.py \
    --set-env-vars GCP_PROJECT=$PROJECT_ID,GCP_DATASET=faang_dataset,BRONZE_TABLE=bronze \
    --max-retries 1 \
    --task-timeout 300s \
    --project=$PROJECT_ID

# Silver ETL
gcloud run jobs deploy silver-etl-job \
    --image $IMAGE_URI \
    --region $REGION \
    --command python \
    --args etl/silver_etl.py \
    --set-env-vars GCP_PROJECT=$PROJECT_ID,GCP_DATASET=faang_dataset,BRONZE_TABLE=bronze,SILVER_TABLE=silver,LOG_LEVEL=INFO \
    --max-retries 1 \
    --task-timeout 300s \
    --project=$PROJECT_ID

# Gold ETL
gcloud run jobs deploy gold-etl-job \
    --image $IMAGE_URI \
    --region $REGION \
    --command python \
    --args etl/gold_etl.py \
    --set-env-vars GCP_PROJECT=$PROJECT_ID,DATASET=faang_dataset,SILVER_TABLE=silver,GOLD_TABLE=gold \
    --max-retries 1 \
    --task-timeout 300s \
    --project=$PROJECT_ID

# Crypto ETL
gcloud run jobs deploy crypto-etl-job \
    --image $IMAGE_URI \
    --region $REGION \
    --command python \
    --args etl/bronze_crypto_etl.py \
    --set-env-vars GCP_PROJECT=$PROJECT_ID,GCP_DATASET=faang_dataset,BRONZE_TABLE=bronze \
    --max-retries 1 \
    --task-timeout 300s \
    --project=$PROJECT_ID

# FRED Economic ETL
gcloud run jobs deploy fred-etl-job \
    --image $IMAGE_URI \
    --region $REGION \
    --command python \
    --args etl/bronze_fred_etl.py \
    --set-env-vars GCP_PROJECT=$PROJECT_ID,GCP_DATASET=faang_dataset,FRED_TABLE=fred_economic_data,FRED_API_KEY=$FRED_API_KEY \
    --max-retries 1 \
    --task-timeout 300s \
    --project=$PROJECT_ID


# Fundamentals ETL
gcloud run jobs deploy fundamentals-etl-job \
    --image $IMAGE_URI \
    --region $REGION \
    --command python \
    --args etl/fundamentals_etl.py \
    --set-env-vars GCP_PROJECT=$PROJECT_ID,GCP_DATASET=faang_dataset \
    --max-retries 1 \
    --task-timeout 300s \
    --project=$PROJECT_ID


# 6. Schedule Jobs (Cloud Scheduler)
# Schedule: Bronze (4:30 PM ET), Silver (4:45 PM ET), Gold (5:00 PM ET)

echo "Creating/Updating Cloud Scheduler Jobs..."

# Function to create/update scheduler for Cloud Run Job
create_scheduler() {
    JOB_NAME=$1
    SCHEDULER_NAME=$2
    SCHEDULE=$3
    
    # URL for Cloud Run Job execution (REST API)
    # Note: Requires Cloud Run Admin or Invoker role for the service account
    URI="https://$REGION-run.googleapis.com/apis/run.googleapis.com/v1/namespaces/$PROJECT_ID/jobs/$JOB_NAME:run"
    
    # Fetch Project Number to construct default Compute SA email
    PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format="value(projectNumber)" --project=$PROJECT_ID)
    SA_EMAIL="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"
    
    echo "Using Service Account for Scheduler: $SA_EMAIL"

    echo "Scheduling $JOB_NAME via $SCHEDULER_NAME ($SCHEDULE)..."
    
    gcloud scheduler jobs create http $SCHEDULER_NAME \
        --location $REGION \
        --schedule="$SCHEDULE" \
        --time-zone="America/New_York" \
        --uri="$URI" \
        --http-method=POST \
        --oauth-service-account-email="$SA_EMAIL" \
        --attempt-deadline=320s \
        --project=$PROJECT_ID \
        --quiet || \
    gcloud scheduler jobs update http $SCHEDULER_NAME \
        --location $REGION \
        --schedule="$SCHEDULE" \
        --time-zone="America/New_York" \
        --uri="$URI" \
        --http-method=POST \
        --oauth-service-account-email="$SA_EMAIL" \
        --attempt-deadline=320s \
        --project=$PROJECT_ID \
        --quiet
}

# Bronze (Stocks) - 8:00 PM ET (weekdays, well after market settlement)
create_scheduler "bronze-etl-job" "bronze-daily-trigger" "0 20 * * 1-5"

# Bronze (Crypto) - 8:15 PM ET (daily, just after 00:00 UTC day boundary)
create_scheduler "crypto-etl-job" "crypto-daily-trigger" "15 20 * * *"

# Silver Transform - 8:30 PM ET (daily, handles both stocks & crypto)
create_scheduler "silver-etl-job" "silver-daily-trigger" "30 20 * * *"

# Gold Analytics - 8:45 PM ET (daily, calculating all indicators cleanly)
create_scheduler "gold-etl-job" "gold-daily-trigger" "45 20 * * *"

# Fundamentals - 9:00 PM ET (weekdays, after analytical summaries)
create_scheduler "fundamentals-etl-job" "fundamentals-daily-trigger" "0 21 * * 1-5"

# FRED Economic Data - 6:00 AM ET Monday (weekly, after FRED updates complete)
create_scheduler "fred-etl-job" "fred-weekly-trigger" "0 6 * * 1"

echo "Deployment Complete! 🚀"
