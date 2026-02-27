"""Seed script for ML Pipeline Architect - creates sample pipelines and demo user."""
import asyncio
import uuid
from datetime import datetime, timezone

from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from dotenv import load_dotenv
import os

from analysis_engine import analyze_pipeline

load_dotenv()

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

DEMO_USER = {
    "user_id": "demo-user-001",
    "email": "demo@mlpipeline.dev",
    "password_hash": pwd_context.hash("demo1234"),
    "name": "Demo User",
    "is_guest": False,
    "created_at": datetime.now(timezone.utc).isoformat(),
}

BATCH_TRAINING_PIPELINE = {
    "pipeline_id": "template-batch-training",
    "user_id": "system",
    "name": "Batch Training Pipeline",
    "description": "End-to-end batch model training with data processing, feature engineering, and monitoring.",
    "is_template": True,
    "thumbnail": "batch",
    "nodes": [
        {"id": "ds-1", "type": "data_source", "position": {"x": 100, "y": 50}, "data": {"label": "S3 Data Lake", "config": {"source_type": "s3", "format": "parquet", "size_gb": 100}}},
        {"id": "dp-1", "type": "data_processing", "position": {"x": 100, "y": 200}, "data": {"label": "Spark ETL Job", "config": {"engine": "spark", "partitions": 200, "validation": True}}},
        {"id": "fe-1", "type": "feature_engineering", "position": {"x": 100, "y": 350}, "data": {"label": "Feature Store", "config": {"store": "feast", "features": 150, "window": "30d"}}},
        {"id": "mt-1", "type": "model_training", "position": {"x": 100, "y": 500}, "data": {"label": "XGBoost Trainer", "config": {"framework": "xgboost", "gpu": False, "epochs": 100, "cv_folds": 5}}},
        {"id": "bi-1", "type": "batch_inference", "position": {"x": 100, "y": 650}, "data": {"label": "Batch Predict", "config": {"batch_size": 10000, "output": "s3", "schedule": "daily"}}},
        {"id": "mo-1", "type": "monitoring", "position": {"x": 350, "y": 500}, "data": {"label": "MLflow Tracking", "config": {"platform": "mlflow", "metrics": ["accuracy", "f1", "auc"], "alerts": True}}},
    ],
    "edges": [
        {"id": "e-1", "source": "ds-1", "target": "dp-1", "type": "smoothstep", "animated": True},
        {"id": "e-2", "source": "dp-1", "target": "fe-1", "type": "smoothstep", "animated": True},
        {"id": "e-3", "source": "fe-1", "target": "mt-1", "type": "smoothstep", "animated": True},
        {"id": "e-4", "source": "mt-1", "target": "bi-1", "type": "smoothstep", "animated": True},
        {"id": "e-5", "source": "mt-1", "target": "mo-1", "type": "smoothstep", "animated": False},
    ],
    "created_at": datetime.now(timezone.utc).isoformat(),
    "updated_at": datetime.now(timezone.utc).isoformat(),
}

REALTIME_INFERENCE_PIPELINE = {
    "pipeline_id": "template-realtime-inference",
    "user_id": "system",
    "name": "Real-time Inference Pipeline",
    "description": "Low-latency real-time serving with caching, feature computation, and monitoring.",
    "is_template": True,
    "thumbnail": "realtime",
    "nodes": [
        {"id": "ds-1", "type": "data_source", "position": {"x": 100, "y": 50}, "data": {"label": "Kafka Stream", "config": {"source_type": "kafka", "topic": "user-events", "throughput": "10k/s"}}},
        {"id": "dp-1", "type": "data_processing", "position": {"x": 100, "y": 200}, "data": {"label": "Stream Processor", "config": {"engine": "flink", "window": "5s", "watermark": "10s"}}},
        {"id": "fe-1", "type": "feature_engineering", "position": {"x": 100, "y": 350}, "data": {"label": "Real-time Features", "config": {"store": "redis", "ttl": "1h", "features": 45}}},
        {"id": "ca-1", "type": "cache", "position": {"x": 100, "y": 500}, "data": {"label": "Redis Cache", "config": {"engine": "redis", "ttl": "5m", "max_memory": "4GB"}}},
        {"id": "ri-1", "type": "realtime_inference", "position": {"x": 100, "y": 650}, "data": {"label": "TF Serving", "config": {"framework": "tensorflow", "replicas": 3, "gpu": True, "latency_sla": "50ms"}}},
        {"id": "mo-1", "type": "monitoring", "position": {"x": 350, "y": 500}, "data": {"label": "Prometheus + Grafana", "config": {"platform": "prometheus", "metrics": ["latency_p99", "throughput", "error_rate"], "alerts": True}}},
    ],
    "edges": [
        {"id": "e-1", "source": "ds-1", "target": "dp-1", "type": "smoothstep", "animated": True},
        {"id": "e-2", "source": "dp-1", "target": "fe-1", "type": "smoothstep", "animated": True},
        {"id": "e-3", "source": "fe-1", "target": "ca-1", "type": "smoothstep", "animated": True},
        {"id": "e-4", "source": "ca-1", "target": "ri-1", "type": "smoothstep", "animated": True},
        {"id": "e-5", "source": "ri-1", "target": "mo-1", "type": "smoothstep", "animated": False},
    ],
    "created_at": datetime.now(timezone.utc).isoformat(),
    "updated_at": datetime.now(timezone.utc).isoformat(),
}

RAG_LLM_PIPELINE = {
    "pipeline_id": "template-rag-llm",
    "user_id": "system",
    "name": "RAG-style LLM Pipeline",
    "description": "Retrieval-Augmented Generation pipeline with document processing, vector search, and LLM serving.",
    "is_template": True,
    "thumbnail": "rag",
    "nodes": [
        {"id": "ds-1", "type": "data_source", "position": {"x": 100, "y": 50}, "data": {"label": "Document Store", "config": {"source_type": "s3", "format": "pdf/txt", "documents": 50000}}},
        {"id": "dp-1", "type": "data_processing", "position": {"x": 100, "y": 200}, "data": {"label": "Chunking + Embedding", "config": {"chunk_size": 512, "overlap": 50, "model": "text-embedding-3-small"}}},
        {"id": "ca-1", "type": "cache", "position": {"x": 100, "y": 350}, "data": {"label": "Vector DB (Pinecone)", "config": {"engine": "pinecone", "dimensions": 1536, "metric": "cosine", "index_size": "1M"}}},
        {"id": "ri-1", "type": "realtime_inference", "position": {"x": 100, "y": 500}, "data": {"label": "LLM Gateway", "config": {"model": "gpt-4", "max_tokens": 2048, "temperature": 0.7, "context_window": 8192}}},
        {"id": "mo-1", "type": "monitoring", "position": {"x": 350, "y": 350}, "data": {"label": "LangSmith Tracing", "config": {"platform": "langsmith", "metrics": ["token_usage", "latency", "relevance_score"], "alerts": True}}},
    ],
    "edges": [
        {"id": "e-1", "source": "ds-1", "target": "dp-1", "type": "smoothstep", "animated": True},
        {"id": "e-2", "source": "dp-1", "target": "ca-1", "type": "smoothstep", "animated": True},
        {"id": "e-3", "source": "ca-1", "target": "ri-1", "type": "smoothstep", "animated": True},
        {"id": "e-4", "source": "ri-1", "target": "mo-1", "type": "smoothstep", "animated": False},
    ],
    "created_at": datetime.now(timezone.utc).isoformat(),
    "updated_at": datetime.now(timezone.utc).isoformat(),
}


async def seed():
    client = AsyncIOMotorClient(MONGO_URL)
    db_inst = client[DB_NAME]

    # Clear existing data
    await db_inst["users"].delete_many({})
    await db_inst["pipelines"].delete_many({})
    await db_inst["analyses"].delete_many({})

    # Insert demo user
    await db_inst["users"].insert_one(DEMO_USER.copy())
    print(f"Created demo user: demo@mlpipeline.dev / demo1234")

    # Insert template pipelines
    for tpl in [BATCH_TRAINING_PIPELINE, REALTIME_INFERENCE_PIPELINE, RAG_LLM_PIPELINE]:
        tpl_copy = tpl.copy()
        await db_inst["pipelines"].insert_one(tpl_copy)
        print(f"Created template: {tpl['name']}")

        # Pre-compute analysis
        result = analyze_pipeline(tpl["nodes"], tpl["edges"])
        analysis_doc = {
            "analysis_id": str(uuid.uuid4()),
            "pipeline_id": tpl["pipeline_id"],
            "user_id": "system",
            "score": result["score"],
            "latency": result["latency"],
            "scalability": result["scalability"],
            "cost_estimate": result["cost_estimate"],
            "production_readiness": result["production_readiness"],
            "warnings": result["warnings"],
            "recommendations": result["recommendations"],
            "summary": result["summary"],
            "node_count": len(tpl["nodes"]),
            "edge_count": len(tpl["edges"]),
            "node_breakdown": result["node_breakdown"],
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db_inst["analyses"].insert_one(analysis_doc)

    # Clone templates for demo user
    for tpl in [BATCH_TRAINING_PIPELINE, REALTIME_INFERENCE_PIPELINE, RAG_LLM_PIPELINE]:
        clone = {
            **tpl,
            "pipeline_id": str(uuid.uuid4()),
            "user_id": DEMO_USER["user_id"],
            "is_template": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        await db_inst["pipelines"].insert_one(clone)

    await db_inst["users"].create_index("email", unique=True)
    await db_inst["pipelines"].create_index("user_id")
    await db_inst["pipelines"].create_index("is_template")
    await db_inst["analyses"].create_index("pipeline_id")

    print("Seed complete!")
    client.close()


if __name__ == "__main__":
    asyncio.run(seed())
