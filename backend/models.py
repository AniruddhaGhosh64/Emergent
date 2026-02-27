from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class UserRegister(BaseModel):
    email: str
    password: str
    name: str


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    is_guest: bool
    created_at: str


class TokenResponse(BaseModel):
    token: str
    user: UserResponse


class NodeData(BaseModel):
    label: str
    config: Dict[str, Any] = {}


class PipelineNode(BaseModel):
    id: str
    type: str
    position: Dict[str, float]
    data: NodeData


class PipelineEdge(BaseModel):
    id: str
    source: str
    target: str
    type: str = "smoothstep"
    animated: bool = False


class PipelineCreate(BaseModel):
    name: str
    description: str = ""
    nodes: List[Dict[str, Any]] = []
    edges: List[Dict[str, Any]] = []


class PipelineUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    nodes: Optional[List[Dict[str, Any]]] = None
    edges: Optional[List[Dict[str, Any]]] = None


class PipelineResponse(BaseModel):
    id: str
    user_id: str
    name: str
    description: str
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    is_template: bool
    thumbnail: str
    created_at: str
    updated_at: str


class AnalysisResponse(BaseModel):
    id: str
    pipeline_id: str
    score: float
    latency: str
    scalability: str
    cost_estimate: str
    production_readiness: str
    warnings: List[Dict[str, str]]
    recommendations: List[Dict[str, str]]
    summary: str
    node_count: int
    edge_count: int
    node_breakdown: Dict[str, int]
    created_at: str
