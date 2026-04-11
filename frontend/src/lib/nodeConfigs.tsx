import { NodeType, NodeTypeConfig } from "../types";
import {
  Database, Settings2, Sparkles, Brain,
  Layers, Zap, HardDrive, Activity
} from "lucide-react";

export const NODE_TYPE_CONFIGS: Record<NodeType, NodeTypeConfig> = {
  data_source: {
    type: "data_source",
    label: "Data Source",
    description: "Data ingestion endpoint",
    icon: "Database",
    color: "#10b981",
    borderColor: "border-emerald-500",
    bgColor: "bg-emerald-500/10",
  },
  data_processing: {
    type: "data_processing",
    label: "Data Processing",
    description: "ETL & data validation",
    icon: "Settings2",
    color: "#3b82f6",
    borderColor: "border-blue-500",
    bgColor: "bg-blue-500/10",
  },
  feature_engineering: {
    type: "feature_engineering",
    label: "Feature Engineering",
    description: "Feature extraction & store",
    icon: "Sparkles",
    color: "#f59e0b",
    borderColor: "border-amber-500",
    bgColor: "bg-amber-500/10",
  },
  model_training: {
    type: "model_training",
    label: "Model Training",
    description: "Model training & tuning",
    icon: "Brain",
    color: "#8b5cf6",
    borderColor: "border-purple-500",
    bgColor: "bg-purple-500/10",
  },
  batch_inference: {
    type: "batch_inference",
    label: "Batch Inference",
    description: "Batch prediction jobs",
    icon: "Layers",
    color: "#06b6d4",
    borderColor: "border-cyan-500",
    bgColor: "bg-cyan-500/10",
  },
  realtime_inference: {
    type: "realtime_inference",
    label: "Real-time Inference",
    description: "Live serving endpoint",
    icon: "Zap",
    color: "#ec4899",
    borderColor: "border-pink-500",
    bgColor: "bg-pink-500/10",
  },
  cache: {
    type: "cache",
    label: "Cache",
    description: "Caching layer",
    icon: "HardDrive",
    color: "#14b8a6",
    borderColor: "border-teal-500",
    bgColor: "bg-teal-500/10",
  },
  monitoring: {
    type: "monitoring",
    label: "Monitoring",
    description: "Observability & alerts",
    icon: "Activity",
    color: "#f97316",
    borderColor: "border-orange-500",
    bgColor: "bg-orange-500/10",
  },
};

export const NODE_ICONS: Record<string, React.FC<any>> = {
  Database, Settings2, Sparkles, Brain, Layers, Zap, HardDrive, Activity,
};

export const ALL_NODE_TYPES: NodeType[] = [
  "data_source", "data_processing", "feature_engineering", "model_training",
  "batch_inference", "realtime_inference", "cache", "monitoring",
];

export const DEFAULT_NODE_CONFIGS: Record<NodeType, Record<string, any>> = {
  data_source: { source_type: "s3", format: "parquet", size_gb: 10 },
  data_processing: { engine: "spark", partitions: 50, validation: true },
  feature_engineering: { store: "feast", features: 50, window: "7d" },
  model_training: { framework: "pytorch", gpu: false, epochs: 50, cv_folds: 3 },
  batch_inference: { batch_size: 1000, output: "s3", schedule: "daily" },
  realtime_inference: { framework: "tensorflow", replicas: 2, gpu: false, latency_sla: "100ms" },
  cache: { engine: "redis", ttl: "5m", max_memory: "2GB" },
  monitoring: { platform: "prometheus", metrics: ["latency", "throughput", "errors"], alerts: true },
};
