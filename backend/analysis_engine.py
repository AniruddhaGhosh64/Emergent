from typing import List, Dict, Any
from dataclasses import dataclass, field


NODE_PROPERTIES = {
    "data_source": {
        "latency_weight": 1,
        "cost_weight": 1,
        "category": "input",
        "display": "Data Source",
        "description": "Ingests raw data from external sources",
    },
    "data_processing": {
        "latency_weight": 2,
        "cost_weight": 1,
        "category": "processing",
        "display": "Data Processing",
        "description": "Cleans, transforms, and validates data",
    },
    "feature_engineering": {
        "latency_weight": 2,
        "cost_weight": 2,
        "category": "processing",
        "display": "Feature Engineering",
        "description": "Extracts and computes ML features",
    },
    "model_training": {
        "latency_weight": 5,
        "cost_weight": 5,
        "category": "compute",
        "display": "Model Training",
        "description": "Trains ML models on prepared data",
    },
    "batch_inference": {
        "latency_weight": 3,
        "cost_weight": 3,
        "category": "inference",
        "display": "Batch Inference",
        "description": "Runs predictions on batches of data",
    },
    "realtime_inference": {
        "latency_weight": 1,
        "cost_weight": 4,
        "category": "inference",
        "display": "Real-time Inference",
        "description": "Serves predictions in real-time",
    },
    "cache": {
        "latency_weight": 0,
        "cost_weight": 1,
        "category": "optimization",
        "display": "Cache",
        "description": "Caches results for faster retrieval",
    },
    "monitoring": {
        "latency_weight": 0,
        "cost_weight": 1,
        "category": "observability",
        "display": "Monitoring",
        "description": "Tracks metrics, logs, and alerts",
    },
}


@dataclass
class NodePresence:
    """Tracks which node types are present in the pipeline."""
    monitoring: bool = False
    cache: bool = False
    data_source: bool = False
    data_processing: bool = False
    feature_engineering: bool = False
    model_training: bool = False
    batch_inference: bool = False
    realtime_inference: bool = False

    @property
    def has_inference(self) -> bool:
        return self.batch_inference or self.realtime_inference


@dataclass
class AnalysisResult:
    """Accumulates analysis findings."""
    score: float = 5.0
    latency: str = "Low"
    scalability: str = "Low"
    cost_estimate: str = "Low ($50-200/mo)"
    production_readiness: str = "Not Ready"
    warnings: List[Dict[str, str]] = field(default_factory=list)
    recommendations: List[Dict[str, str]] = field(default_factory=list)
    summary: str = ""
    node_breakdown: Dict[str, int] = field(default_factory=dict)


class PipelineAnalyzer:
    """Rule-based analyzer for ML pipeline designs."""

    def __init__(self, nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]):
        self.nodes = nodes
        self.edges = edges
        self.node_types = [n.get("type", "unknown") for n in nodes]
        self.presence = self._detect_node_presence()
        self.result = AnalysisResult()
        self.result.node_breakdown = self._count_node_types()

    def _detect_node_presence(self) -> NodePresence:
        return NodePresence(
            monitoring="monitoring" in self.node_types,
            cache="cache" in self.node_types,
            data_source="data_source" in self.node_types,
            data_processing="data_processing" in self.node_types,
            feature_engineering="feature_engineering" in self.node_types,
            model_training="model_training" in self.node_types,
            batch_inference="batch_inference" in self.node_types,
            realtime_inference="realtime_inference" in self.node_types,
        )

    def _count_node_types(self) -> Dict[str, int]:
        counts: Dict[str, int] = {}
        for nt in self.node_types:
            counts[nt] = counts.get(nt, 0) + 1
        return counts

    def _check_structure(self) -> None:
        p = self.presence
        r = self.result

        if not p.data_source:
            r.warnings.append({"type": "error", "message": "No data source node detected"})
            r.recommendations.append({"priority": "high", "message": "Add a data source node to define data ingestion"})
            r.score -= 1.5

        if not p.has_inference:
            r.warnings.append({"type": "warning", "message": "No inference node detected"})
            r.recommendations.append({"priority": "high", "message": "Add an inference node (batch or real-time) for predictions"})
            r.score -= 1.0

        if not p.monitoring:
            r.warnings.append({"type": "warning", "message": "No monitoring node detected"})
            r.recommendations.append({"priority": "medium", "message": "Add monitoring for observability in production"})
            r.score -= 0.8

        if p.realtime_inference and not p.cache:
            r.warnings.append({"type": "warning", "message": "Real-time inference without cache layer"})
            r.recommendations.append({"priority": "high", "message": "Add a cache node (e.g., Redis) to reduce latency for real-time serving"})
            r.score -= 0.7

        if not p.data_processing:
            r.warnings.append({"type": "info", "message": "No data processing node"})
            r.recommendations.append({"priority": "low", "message": "Consider adding data processing for validation and cleaning"})
            r.score -= 0.3

        if not p.feature_engineering:
            r.warnings.append({"type": "info", "message": "No feature engineering node"})
            r.recommendations.append({"priority": "low", "message": "Feature engineering can improve model performance"})
            r.score -= 0.2

        if p.model_training and not p.data_source:
            r.warnings.append({"type": "error", "message": "Model training without data source"})
            r.score -= 1.0

    def _check_connectivity(self) -> None:
        source_ids = {e.get("source") for e in self.edges}
        target_ids = {e.get("target") for e in self.edges}
        node_ids = {n.get("id") for n in self.nodes}
        disconnected = node_ids - source_ids - target_ids

        if disconnected and len(self.nodes) > 1:
            count = len(disconnected)
            self.result.warnings.append({"type": "warning", "message": f"{count} disconnected node(s) found"})
            self.result.recommendations.append({"priority": "medium", "message": "Connect all nodes to form a complete pipeline"})
            self.result.score -= 0.5 * min(count, 3)

    def _apply_positive_signals(self) -> None:
        p = self.presence
        if p.monitoring:
            self.result.score += 0.5
        if p.cache:
            self.result.score += 0.3
        if p.feature_engineering:
            self.result.score += 0.3
        if p.data_processing:
            self.result.score += 0.2
        if len(self.edges) >= len(self.nodes) - 1 and len(self.nodes) > 1:
            self.result.score += 0.5

    def _estimate_latency(self) -> None:
        total = sum(
            NODE_PROPERTIES.get(nt, {}).get("latency_weight", 2)
            for nt in self.node_types
        )
        if self.presence.cache:
            total = max(1, total - 2)

        if total <= 4:
            self.result.latency = "Low"
        elif total <= 8:
            self.result.latency = "Medium"
        else:
            self.result.latency = "High"

    def _estimate_cost(self) -> None:
        total = sum(
            NODE_PROPERTIES.get(nt, {}).get("cost_weight", 2)
            for nt in self.node_types
        )
        if total <= 5:
            self.result.cost_estimate = "Low ($50-200/mo)"
        elif total <= 12:
            self.result.cost_estimate = "Medium ($200-800/mo)"
        else:
            self.result.cost_estimate = "High ($800+/mo)"

    def _estimate_scalability(self) -> None:
        p = self.presence
        if p.cache and p.monitoring and p.has_inference:
            self.result.scalability = "High"
        elif p.batch_inference or (p.realtime_inference and p.cache):
            self.result.scalability = "Medium"
        else:
            self.result.scalability = "Low"

    def _assess_readiness(self) -> None:
        critical = sum(1 for w in self.result.warnings if w["type"] == "error")
        medium = sum(1 for w in self.result.warnings if w["type"] == "warning")

        if critical > 0:
            self.result.production_readiness = "Not Ready"
        elif medium > 1:
            self.result.production_readiness = "Needs Work"
        elif medium == 1:
            self.result.production_readiness = "Almost Ready"
        else:
            self.result.production_readiness = "Production Ready"

    def _generate_summary(self) -> None:
        categories = {
            NODE_PROPERTIES.get(nt, {}).get("category", "unknown")
            for nt in self.node_types
        }
        p = self.presence
        pipeline_type = "General"
        if p.realtime_inference and not p.batch_inference:
            pipeline_type = "Real-time Serving"
        elif p.batch_inference and not p.realtime_inference:
            pipeline_type = "Batch Processing"
        elif p.model_training and p.batch_inference:
            pipeline_type = "Training + Batch"
        elif p.model_training:
            pipeline_type = "Training"

        self.result.summary = (
            f"{pipeline_type} pipeline with {len(self.nodes)} nodes and {len(self.edges)} connections. "
            f"Covers {len(categories)} categories: {', '.join(sorted(categories))}. "
            f"Overall score: {self.result.score}/10."
        )

    def analyze(self) -> Dict[str, Any]:
        self._check_structure()
        self._check_connectivity()
        self._apply_positive_signals()
        self._estimate_latency()
        self._estimate_cost()
        self._estimate_scalability()
        self._assess_readiness()
        self.result.score = round(max(0, min(10, self.result.score)), 1)
        self._generate_summary()

        return {
            "score": self.result.score,
            "latency": self.result.latency,
            "scalability": self.result.scalability,
            "cost_estimate": self.result.cost_estimate,
            "production_readiness": self.result.production_readiness,
            "warnings": self.result.warnings,
            "recommendations": self.result.recommendations,
            "summary": self.result.summary,
            "node_breakdown": self.result.node_breakdown,
        }


def analyze_pipeline(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Public API - backward-compatible wrapper."""
    if not nodes:
        return {
            "score": 0,
            "latency": "N/A",
            "scalability": "N/A",
            "cost_estimate": "N/A",
            "production_readiness": "Not Ready",
            "warnings": [{"type": "error", "message": "Pipeline has no nodes"}],
            "recommendations": [{"priority": "high", "message": "Add at least a data source and inference node"}],
            "summary": "Empty pipeline - no analysis possible.",
            "node_breakdown": {},
        }
    return PipelineAnalyzer(nodes, edges).analyze()
