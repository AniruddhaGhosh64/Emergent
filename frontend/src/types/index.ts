export interface User {
  id: string;
  email: string;
  name: string;
  is_guest: boolean;
  created_at: string;
}

export interface TokenResponse {
  token: string;
  user: User;
}

export interface NodeConfig {
  [key: string]: any;
}

export interface PipelineNodeData {
  label: string;
  config: NodeConfig;
}

export interface PipelineNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: PipelineNodeData;
}

export interface PipelineEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
}

export interface Pipeline {
  id: string;
  user_id: string;
  name: string;
  description: string;
  nodes: PipelineNode[];
  edges: PipelineEdge[];
  is_template: boolean;
  thumbnail: string;
  created_at: string;
  updated_at: string;
}

export interface AnalysisWarning {
  type: string;
  message: string;
}

export interface AnalysisRecommendation {
  priority: string;
  message: string;
}

export interface Analysis {
  id: string;
  pipeline_id: string;
  score: number;
  latency: string;
  scalability: string;
  cost_estimate: string;
  production_readiness: string;
  warnings: AnalysisWarning[];
  recommendations: AnalysisRecommendation[];
  summary: string;
  node_count: number;
  edge_count: number;
  node_breakdown: Record<string, number>;
  created_at: string;
}

export type NodeType =
  | "data_source"
  | "data_processing"
  | "feature_engineering"
  | "model_training"
  | "batch_inference"
  | "realtime_inference"
  | "cache"
  | "monitoring";

export interface NodeTypeConfig {
  type: NodeType;
  label: string;
  description: string;
  icon: string;
  color: string;
  borderColor: string;
  bgColor: string;
}
