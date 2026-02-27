from typing import List, Dict, Any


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


def analyze_pipeline(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> Dict[str, Any]:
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

    node_types = [n.get("type", "unknown") for n in nodes]
    node_type_counts = {}
    for nt in node_types:
        node_type_counts[nt] = node_type_counts.get(nt, 0) + 1

    warnings = []
    recommendations = []
    score = 5.0

    has_monitoring = "monitoring" in node_types
    has_cache = "cache" in node_types
    has_data_source = "data_source" in node_types
    has_processing = "data_processing" in node_types
    has_feature_eng = "feature_engineering" in node_types
    has_training = "model_training" in node_types
    has_batch_inf = "batch_inference" in node_types
    has_rt_inf = "realtime_inference" in node_types
    has_inference = has_batch_inf or has_rt_inf

    # --- Structural checks ---
    if not has_data_source:
        warnings.append({"type": "error", "message": "No data source node detected"})
        recommendations.append({"priority": "high", "message": "Add a data source node to define data ingestion"})
        score -= 1.5

    if not has_inference:
        warnings.append({"type": "warning", "message": "No inference node detected"})
        recommendations.append({"priority": "high", "message": "Add an inference node (batch or real-time) for predictions"})
        score -= 1.0

    if not has_monitoring:
        warnings.append({"type": "warning", "message": "No monitoring node detected"})
        recommendations.append({"priority": "medium", "message": "Add monitoring for observability in production"})
        score -= 0.8

    if has_rt_inf and not has_cache:
        warnings.append({"type": "warning", "message": "Real-time inference without cache layer"})
        recommendations.append({"priority": "high", "message": "Add a cache node (e.g., Redis) to reduce latency for real-time serving"})
        score -= 0.7

    if not has_processing:
        warnings.append({"type": "info", "message": "No data processing node"})
        recommendations.append({"priority": "low", "message": "Consider adding data processing for validation and cleaning"})
        score -= 0.3

    if not has_feature_eng:
        warnings.append({"type": "info", "message": "No feature engineering node"})
        recommendations.append({"priority": "low", "message": "Feature engineering can improve model performance"})
        score -= 0.2

    if has_training and not has_data_source:
        warnings.append({"type": "error", "message": "Model training without data source"})
        score -= 1.0

    # --- Connectivity checks ---
    source_ids = {e.get("source") for e in edges}
    target_ids = {e.get("target") for e in edges}
    node_ids = {n.get("id") for n in nodes}
    disconnected = node_ids - source_ids - target_ids
    if disconnected and len(nodes) > 1:
        warnings.append({"type": "warning", "message": f"{len(disconnected)} disconnected node(s) found"})
        recommendations.append({"priority": "medium", "message": "Connect all nodes to form a complete pipeline"})
        score -= 0.5 * min(len(disconnected), 3)

    # --- Positive signals ---
    if has_monitoring:
        score += 0.5
    if has_cache:
        score += 0.3
    if has_feature_eng:
        score += 0.3
    if has_processing:
        score += 0.2
    if len(edges) >= len(nodes) - 1 and len(nodes) > 1:
        score += 0.5

    # --- Latency estimation ---
    total_latency = sum(NODE_PROPERTIES.get(nt, {}).get("latency_weight", 2) for nt in node_types)
    if has_cache:
        total_latency = max(1, total_latency - 2)
    if total_latency <= 4:
        latency = "Low"
    elif total_latency <= 8:
        latency = "Medium"
    else:
        latency = "High"

    # --- Cost estimation ---
    total_cost = sum(NODE_PROPERTIES.get(nt, {}).get("cost_weight", 2) for nt in node_types)
    if total_cost <= 5:
        cost_estimate = "Low ($50-200/mo)"
    elif total_cost <= 12:
        cost_estimate = "Medium ($200-800/mo)"
    else:
        cost_estimate = "High ($800+/mo)"

    # --- Scalability ---
    if has_cache and has_monitoring and (has_batch_inf or has_rt_inf):
        scalability = "High"
    elif has_batch_inf or (has_rt_inf and has_cache):
        scalability = "Medium"
    else:
        scalability = "Low"

    # --- Production readiness ---
    critical_issues = sum(1 for w in warnings if w["type"] == "error")
    medium_issues = sum(1 for w in warnings if w["type"] == "warning")
    if critical_issues > 0:
        production_readiness = "Not Ready"
    elif medium_issues > 1:
        production_readiness = "Needs Work"
    elif medium_issues == 1:
        production_readiness = "Almost Ready"
    else:
        production_readiness = "Production Ready"

    score = round(max(0, min(10, score)), 1)

    # --- Summary ---
    categories = set()
    for nt in node_types:
        cat = NODE_PROPERTIES.get(nt, {}).get("category", "unknown")
        categories.add(cat)

    pipeline_type = "General"
    if has_rt_inf and not has_batch_inf:
        pipeline_type = "Real-time Serving"
    elif has_batch_inf and not has_rt_inf:
        pipeline_type = "Batch Processing"
    elif has_training and has_batch_inf:
        pipeline_type = "Training + Batch"
    elif has_training:
        pipeline_type = "Training"

    summary = (
        f"{pipeline_type} pipeline with {len(nodes)} nodes and {len(edges)} connections. "
        f"Covers {len(categories)} categories: {', '.join(sorted(categories))}. "
        f"Overall score: {score}/10."
    )

    return {
        "score": score,
        "latency": latency,
        "scalability": scalability,
        "cost_estimate": cost_estimate,
        "production_readiness": production_readiness,
        "warnings": warnings,
        "recommendations": recommendations,
        "summary": summary,
        "node_breakdown": node_type_counts,
    }
