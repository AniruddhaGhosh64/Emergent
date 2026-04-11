import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactFlow, {
  Node, Edge, addEdge, Connection, useNodesState, useEdgesState,
  Controls, MiniMap, Background, BackgroundVariant, ReactFlowProvider,
  ReactFlowInstance,
} from "reactflow";
import "reactflow/dist/style.css";
import {
  Save, Play, PanelLeftClose, PanelLeftOpen,
  Pencil, Check, X
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/client";
import { Pipeline, Analysis, NodeType } from "../../types";
import { DEFAULT_NODE_CONFIGS, NODE_TYPE_CONFIGS } from "../../lib/nodeConfigs";
import Header from "../layout/Header";
import NodePalette from "./NodePalette";
import ConfigPanel from "./ConfigPanel";
import CustomNode from "./CustomNode";
import AnalysisReport from "../analysis/AnalysisReport";

const nodeTypes: Record<string, React.ComponentType<any>> = {
  data_source: CustomNode,
  data_processing: CustomNode,
  feature_engineering: CustomNode,
  model_training: CustomNode,
  batch_inference: CustomNode,
  realtime_inference: CustomNode,
  cache: CustomNode,
  monitoring: CustomNode,
};

export default function PipelineBuilder() {
  return (
    <ReactFlowProvider>
      <PipelineBuilderInner />
    </ReactFlowProvider>
  );
}

function PipelineBuilderInner() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [pipeline, setPipeline] = useState<Pipeline | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const p = await api.pipelines.get(id);
        setPipeline(p);
        setNameInput(p.name);
        setNodes(p.nodes.map((n: any) => ({ ...n, type: n.type })));
        setEdges(p.edges.map((e: any) => ({ ...e, type: e.type || "smoothstep" })));
        try {
          const a = await api.analysis.get(id);
          setAnalysis(a);
        } catch {}
      } catch (err: any) {
        toast.error("Failed to load pipeline");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) =>
        addEdge({ ...params, type: "smoothstep", animated: true }, eds)
      );
    },
    [setEdges]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => setSelectedNode(node),
    []
  );

  const onPaneClick = useCallback(() => setSelectedNode(null), []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData("application/reactflow") as NodeType;
      if (!type || !rfInstance) return;
      const position = rfInstance.screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const cfg = NODE_TYPE_CONFIGS[type];
      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: {
          label: cfg?.label || type,
          config: { ...DEFAULT_NODE_CONFIGS[type] },
        },
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [rfInstance, setNodes]
  );

  const handleNodeUpdate = useCallback(
    (nodeId: string, data: any) => {
      setNodes((nds) =>
        nds.map((n) => (n.id === nodeId ? { ...n, data } : n))
      );
      setSelectedNode((prev) => (prev && prev.id === nodeId ? { ...prev, data } : prev));
    },
    [setNodes]
  );

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      const updated = await api.pipelines.update(id, {
        name: nameInput,
        nodes: nodes.map((n) => ({ id: n.id, type: n.type, position: n.position, data: n.data })),
        edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target, type: e.type || "smoothstep", animated: e.animated || false })),
      });
      setPipeline(updated);
      toast.success("Pipeline saved");
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyze = async () => {
    if (!id) return;
    setAnalyzing(true);
    try {
      await handleSave();
      const result = await api.analysis.analyze(id);
      setAnalysis(result);
      setShowAnalysis(true);
      toast.success(`Score: ${result.score}/10`);
    } catch (err: any) {
      toast.error(err.message || "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleNameSave = async () => {
    setEditingName(false);
    if (id && nameInput !== pipeline?.name) {
      try {
        await api.pipelines.update(id, { name: nameInput });
      } catch {}
    }
  };

  const selectedNodeObj = useMemo(
    () => nodes.find((n) => n.id === selectedNode?.id) || null,
    [nodes, selectedNode]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-surface" data-testid="pipeline-builder-page">
      <Header showBack title={pipeline?.name || "Pipeline Builder"} />

      {/* Toolbar */}
      <div className="h-12 glass-strong flex items-center justify-between px-4 border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPaletteOpen(!paletteOpen)}
            className="w-8 h-8 rounded-lg bg-surface-subtle/50 hover:bg-surface-hover flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
            data-testid="toggle-palette"
          >
            {paletteOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
          </button>
          <div className="h-5 w-px bg-slate-800" />
          {editingName ? (
            <div className="flex items-center gap-1.5">
              <input
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleNameSave()}
                className="h-7 px-2 text-sm bg-surface border border-cyan-500/50 rounded-md text-slate-200 outline-none font-heading"
                data-testid="pipeline-name-input"
              />
              <button onClick={handleNameSave} className="text-cyan-400 hover:text-cyan-300"><Check className="w-3.5 h-3.5" /></button>
              <button onClick={() => { setEditingName(false); setNameInput(pipeline?.name || ""); }} className="text-slate-500 hover:text-slate-300"><X className="w-3.5 h-3.5" /></button>
            </div>
          ) : (
            <button
              onClick={() => setEditingName(true)}
              className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-slate-100 transition-colors font-heading"
              data-testid="pipeline-name-edit"
            >
              {nameInput}
              <Pencil className="w-3 h-3 text-slate-500" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="h-8 px-4 bg-surface-subtle hover:bg-surface-hover border border-slate-700 text-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
            data-testid="save-pipeline-button"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="h-8 px-4 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50 active:scale-[0.97]"
            data-testid="analyze-pipeline-button"
          >
            <Play className="w-3.5 h-3.5" />
            {analyzing ? "Analyzing..." : "Analyze"}
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Left: Node Palette */}
        <div className="absolute top-3 left-3 z-10">
          <NodePalette collapsed={!paletteOpen} />
        </div>

        {/* Center: React Flow Canvas */}
        <div ref={reactFlowWrapper} className="flex-1" data-testid="pipeline-canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onInit={setRfInstance}
            nodeTypes={nodeTypes}
            fitView
            snapToGrid
            snapGrid={[15, 15]}
            defaultEdgeOptions={{ type: "smoothstep", animated: true }}
            proOptions={{ hideAttribution: true }}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#334155" />
            <Controls showInteractive={false} />
            <MiniMap
              nodeColor={(n) => {
                const cfg = NODE_TYPE_CONFIGS[n.type as keyof typeof NODE_TYPE_CONFIGS];
                return cfg?.color || "#475569";
              }}
              maskColor="rgba(3, 7, 18, 0.7)"
              style={{ borderRadius: 8 }}
            />
          </ReactFlow>
        </div>

        {/* Right: Config Panel or Analysis */}
        <div className="absolute top-3 right-3 z-10">
          {showAnalysis && analysis ? (
            <AnalysisReport analysis={analysis} onClose={() => setShowAnalysis(false)} />
          ) : (
            <ConfigPanel
              node={selectedNodeObj}
              onClose={() => setSelectedNode(null)}
              onUpdate={handleNodeUpdate}
            />
          )}
        </div>
      </div>
    </div>
  );
}
