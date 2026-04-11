import os
import uuid
from datetime import datetime, timezone, timedelta
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from jose import jwt, JWTError
from dotenv import load_dotenv

from database import db, users_collection, pipelines_collection, analyses_collection
from models import (
    UserRegister, UserLogin, UserResponse, TokenResponse,
    PipelineCreate, PipelineUpdate, PipelineResponse, AnalysisResponse,
)
from analysis_engine import analyze_pipeline
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

load_dotenv()

JWT_SECRET = os.environ.get("JWT_SECRET")
JWT_EXPIRY_HOURS = int(os.environ.get("JWT_EXPIRY_HOURS", "24"))
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await users_collection.create_index("email", unique=True)
    await pipelines_collection.create_index("user_id")
    await pipelines_collection.create_index("is_template")
    await analyses_collection.create_index("pipeline_id")
    yield


app = FastAPI(title="ML Pipeline Architect API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Auth Helpers ---

def create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def format_user(user_doc: dict) -> UserResponse:
    return UserResponse(
        id=user_doc["user_id"],
        email=user_doc["email"],
        name=user_doc["name"],
        is_guest=user_doc.get("is_guest", False),
        created_at=user_doc["created_at"],
    )


async def get_current_user(authorization: str = Header(None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        user_id = payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await users_collection.find_one({"user_id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


# --- Auth Routes ---

@app.post("/api/auth/register", response_model=TokenResponse)
async def register(data: UserRegister):
    existing = await users_collection.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    user_doc = {
        "user_id": user_id,
        "email": data.email,
        "password_hash": pwd_context.hash(data.password),
        "name": data.name,
        "is_guest": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await users_collection.insert_one(user_doc)
    token = create_token(user_id)
    return TokenResponse(token=token, user=format_user(user_doc))


@app.post("/api/auth/login", response_model=TokenResponse)
async def login(data: UserLogin):
    user = await users_collection.find_one({"email": data.email}, {"_id": 0})
    if not user or not pwd_context.verify(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(user["user_id"])
    return TokenResponse(token=token, user=format_user(user))


@app.post("/api/auth/guest", response_model=TokenResponse)
async def guest_login():
    guest_id = str(uuid.uuid4())
    guest_name = f"Guest_{guest_id[:6]}"
    user_doc = {
        "user_id": guest_id,
        "email": f"{guest_name.lower()}@guest.local",
        "password_hash": "",
        "name": guest_name,
        "is_guest": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await users_collection.insert_one(user_doc)

    templates = await pipelines_collection.find({"is_template": True}, {"_id": 0}).to_list(100)
    for tpl in templates:
        clone_doc = {
            **tpl,
            "pipeline_id": str(uuid.uuid4()),
            "user_id": guest_id,
            "is_template": False,
            "name": tpl["name"],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        await pipelines_collection.insert_one(clone_doc)

    token = create_token(guest_id)
    return TokenResponse(token=token, user=format_user(user_doc))


@app.get("/api/auth/me", response_model=UserResponse)
async def get_me(user: dict = Depends(get_current_user)):
    return format_user(user)


# --- Pipeline Routes ---

@app.get("/api/pipelines", response_model=list[PipelineResponse])
async def list_pipelines(user: dict = Depends(get_current_user)):
    docs = await pipelines_collection.find(
        {"user_id": user["user_id"], "is_template": False}, {"_id": 0}
    ).sort("updated_at", -1).to_list(100)
    return [_format_pipeline(d) for d in docs]


@app.post("/api/pipelines", response_model=PipelineResponse)
async def create_pipeline(data: PipelineCreate, user: dict = Depends(get_current_user)):
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "pipeline_id": str(uuid.uuid4()),
        "user_id": user["user_id"],
        "name": data.name,
        "description": data.description,
        "nodes": data.nodes,
        "edges": data.edges,
        "is_template": False,
        "thumbnail": "",
        "created_at": now,
        "updated_at": now,
    }
    await pipelines_collection.insert_one(doc)
    return _format_pipeline(doc)


@app.get("/api/pipelines/templates", response_model=list[PipelineResponse])
async def list_templates():
    docs = await pipelines_collection.find({"is_template": True}, {"_id": 0}).to_list(100)
    return [_format_pipeline(d) for d in docs]


@app.get("/api/pipelines/{pipeline_id}", response_model=PipelineResponse)
async def get_pipeline(pipeline_id: str, user: dict = Depends(get_current_user)):
    doc = await pipelines_collection.find_one(
        {"pipeline_id": pipeline_id}, {"_id": 0}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    if doc["user_id"] != user["user_id"] and not doc.get("is_template"):
        raise HTTPException(status_code=403, detail="Access denied")
    return _format_pipeline(doc)


@app.put("/api/pipelines/{pipeline_id}", response_model=PipelineResponse)
async def update_pipeline(pipeline_id: str, data: PipelineUpdate, user: dict = Depends(get_current_user)):
    doc = await pipelines_collection.find_one(
        {"pipeline_id": pipeline_id, "user_id": user["user_id"]}, {"_id": 0}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    updates = {"updated_at": datetime.now(timezone.utc).isoformat()}
    if data.name is not None:
        updates["name"] = data.name
    if data.description is not None:
        updates["description"] = data.description
    if data.nodes is not None:
        updates["nodes"] = data.nodes
    if data.edges is not None:
        updates["edges"] = data.edges
    await pipelines_collection.update_one(
        {"pipeline_id": pipeline_id}, {"$set": updates}
    )
    updated = await pipelines_collection.find_one({"pipeline_id": pipeline_id}, {"_id": 0})
    return _format_pipeline(updated)


@app.delete("/api/pipelines/{pipeline_id}")
async def delete_pipeline(pipeline_id: str, user: dict = Depends(get_current_user)):
    result = await pipelines_collection.delete_one(
        {"pipeline_id": pipeline_id, "user_id": user["user_id"]}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    await analyses_collection.delete_many({"pipeline_id": pipeline_id})
    return {"status": "deleted"}


@app.post("/api/pipelines/{pipeline_id}/clone", response_model=PipelineResponse)
async def clone_pipeline(pipeline_id: str, user: dict = Depends(get_current_user)):
    source = await pipelines_collection.find_one({"pipeline_id": pipeline_id}, {"_id": 0})
    if not source:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    now = datetime.now(timezone.utc).isoformat()
    clone_doc = {
        "pipeline_id": str(uuid.uuid4()),
        "user_id": user["user_id"],
        "name": f"{source['name']} (Copy)",
        "description": source.get("description", ""),
        "nodes": source["nodes"],
        "edges": source["edges"],
        "is_template": False,
        "thumbnail": source.get("thumbnail", ""),
        "created_at": now,
        "updated_at": now,
    }
    await pipelines_collection.insert_one(clone_doc)
    return _format_pipeline(clone_doc)


# --- Import/Export ---

class PipelineImport(BaseModel):
    name: str
    description: Optional[str] = ""
    nodes: List[Dict[str, Any]] = []
    edges: List[Dict[str, Any]] = []


@app.post("/api/pipelines/import", response_model=PipelineResponse)
async def import_pipeline(data: PipelineImport, user: dict = Depends(get_current_user)):
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "pipeline_id": str(uuid.uuid4()),
        "user_id": user["user_id"],
        "name": data.name,
        "description": data.description or "",
        "nodes": data.nodes,
        "edges": data.edges,
        "is_template": False,
        "thumbnail": "",
        "created_at": now,
        "updated_at": now,
    }
    await pipelines_collection.insert_one(doc)
    return _format_pipeline(doc)


# --- Analysis Routes ---

@app.post("/api/pipelines/{pipeline_id}/analyze", response_model=AnalysisResponse)
async def analyze(pipeline_id: str, user: dict = Depends(get_current_user)):
    doc = await pipelines_collection.find_one(
        {"pipeline_id": pipeline_id}, {"_id": 0}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    if doc["user_id"] != user["user_id"] and not doc.get("is_template"):
        raise HTTPException(status_code=403, detail="Access denied")

    result = analyze_pipeline(doc.get("nodes", []), doc.get("edges", []))
    now = datetime.now(timezone.utc).isoformat()
    analysis_id = str(uuid.uuid4())
    analysis_doc = {
        "analysis_id": analysis_id,
        "pipeline_id": pipeline_id,
        "user_id": user["user_id"],
        "score": result["score"],
        "latency": result["latency"],
        "scalability": result["scalability"],
        "cost_estimate": result["cost_estimate"],
        "production_readiness": result["production_readiness"],
        "warnings": result["warnings"],
        "recommendations": result["recommendations"],
        "summary": result["summary"],
        "node_count": len(doc.get("nodes", [])),
        "edge_count": len(doc.get("edges", [])),
        "node_breakdown": result["node_breakdown"],
        "created_at": now,
    }

    await analyses_collection.delete_many({"pipeline_id": pipeline_id})
    await analyses_collection.insert_one(analysis_doc)
    return _format_analysis(analysis_doc)


@app.get("/api/pipelines/{pipeline_id}/analysis", response_model=AnalysisResponse)
async def get_analysis(pipeline_id: str, user: dict = Depends(get_current_user)):
    doc = await analyses_collection.find_one(
        {"pipeline_id": pipeline_id}, {"_id": 0}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="No analysis found")
    return _format_analysis(doc)


# --- Health ---

@app.get("/api/health")
async def health():
    return {"status": "ok"}


# --- Helpers ---

def _format_pipeline(doc: dict) -> PipelineResponse:
    return PipelineResponse(
        id=doc["pipeline_id"],
        user_id=doc["user_id"],
        name=doc["name"],
        description=doc.get("description", ""),
        nodes=doc.get("nodes", []),
        edges=doc.get("edges", []),
        is_template=doc.get("is_template", False),
        thumbnail=doc.get("thumbnail", ""),
        created_at=doc.get("created_at", ""),
        updated_at=doc.get("updated_at", ""),
    )


def _format_analysis(doc: dict) -> AnalysisResponse:
    return AnalysisResponse(
        id=doc["analysis_id"],
        pipeline_id=doc["pipeline_id"],
        score=doc["score"],
        latency=doc["latency"],
        scalability=doc["scalability"],
        cost_estimate=doc["cost_estimate"],
        production_readiness=doc["production_readiness"],
        warnings=doc["warnings"],
        recommendations=doc["recommendations"],
        summary=doc["summary"],
        node_count=doc.get("node_count", 0),
        edge_count=doc.get("edge_count", 0),
        node_breakdown=doc.get("node_breakdown", {}),
        created_at=doc.get("created_at", ""),
    )
