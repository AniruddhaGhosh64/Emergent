import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactFlow, {
  Controls, MiniMap, Background, BackgroundVariant,
  ReactFlowProvider, ReactFlowInstance, NodeChange, EdgeChange,
} from "reactflow";
import "reactflow/dist/style.css";
import toast from "react-hot-toast";
import { NODE_TYPE_CONFIGS } from "../../lib/nodeConfigs";
import Header from "../layout/Header";
import NodePalette from "./NodePalette";
import ConfigPanel from "./ConfigPanel";
import CustomNode from "./CustomNode";
import PipelineToolbar from "./PipelineToolbar";
import AnalysisReport from "../analysis/AnalysisReport";
import { usePipelineData, useNodeDrop } from "../../hooks/usePipelineData";
import { useUndoRedo, useUndoRedoKeyboard } from "../../hooks/useUndoRedo";
import { api } from "../../api/client";
import { useTheme } from "../../context/ThemeContext";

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
  const { theme } = useTheme();
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(window.innerWidth > 768);
  const [editingName, setEditingName] = useState(false);

  const {
    nodes, edges, onNodesChange, onEdgesChange,
    setNodes, setEdges, onConnect, onNodeClick, onPaneClick,
    pipeline, loading, saving, analyzing,
    analysis, showAnalysis, setShowAnalysis,
    selectedNode, setSelectedNode,
    nameInput, setNameInput,
    handleSave, handleAnalyze, handleNameSave, handleNodeUpdate,
  } = usePipelineData(id);

  const { onDragOver, onDrop } = useNodeDrop(rfInstance, setNodes);
  const { takeSnapshot, undo, redo, canUndo, canRedo } = useUndoRedo();

  // Take initial snapshot when pipeline loads
  useEffect(() => {
    if (!loading && (nodes.length > 0 || edges.length > 0)) {
      takeSnapshot(nodes, edges);
    }
  }, [loading]); // intentionally only on load

  // Wrap onNodesChange to capture snapshots for meaningful changes
  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const meaningful = changes.some(
        (c) => c.type === "remove" || c.type === "add"
      );
      if (meaningful) takeSnapshot(nodes, edges);
      onNodesChange(changes);
    },
    [nodes, edges, takeSnapshot, onNodesChange]
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const meaningful = changes.some(
        (c) => c.type === "remove" || c.type === "add"
      );
      if (meaningful) takeSnapshot(nodes, edges);
      onEdgesChange(changes);
    },
    [nodes, edges, takeSnapshot, onEdgesChange]
  );

  const handleConnect = useCallback(
    (params: any) => {
      takeSnapshot(nodes, edges);
      onConnect(params);
    },
    [nodes, edges, takeSnapshot, onConnect]
  );

  const handleUndo = useCallback(() => {
    const snap = undo();
    if (snap) {
      setNodes(snap.nodes);
      setEdges(snap.edges);
    }
  }, [undo, setNodes, setEdges]);

  const handleRedo = useCallback(() => {
    const snap = redo();
    if (snap) {
      setNodes(snap.nodes);
      setEdges(snap.edges);
    }
  }, [redo, setNodes, setEdges]);

  useUndoRedoKeyboard(handleUndo, handleRedo);

  // Override the onDrop from useNodeDrop to add snapshot
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      takeSnapshot(nodes, edges);
      onDrop(e);
    },
    [nodes, edges, takeSnapshot, onDrop]
  );

  const handleExport = useCallback(() => {
    const data = {
      name: nameInput || pipeline?.name || "pipeline",
      description: pipeline?.description || "",
      nodes: nodes.map((n) => ({
        id: n.id, type: n.type, position: n.position, data: n.data,
      })),
      edges: edges.map((e) => ({
        id: e.id, source: e.source, target: e.target,
        type: e.type || "smoothstep", animated: e.animated || false,
      })),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.name.replace(/\s+/g, "_").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Pipeline exported");
  }, [nameInput, pipeline, nodes, edges]);

  const handleImport = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data.nodes || !data.edges) {
          toast.error("Invalid pipeline JSON");
          return;
        }
        const imported = await api.pipelines.import({
          name: data.name || "Imported Pipeline",
          description: data.description || "",
          nodes: data.nodes,
          edges: data.edges,
        });
        toast.success("Pipeline imported");
        navigate(`/pipeline/${imported.id}`);
      } catch (err: any) {
        toast.error(err.message || "Import failed");
      }
    },
    [navigate]
  );

  const onNameSaveAndClose = useCallback(() => {
    setEditingName(false);
    handleNameSave();
  }, [handleNameSave]);

  const onNameCancel = useCallback(() => {
    setEditingName(false);
    setNameInput(pipeline?.name || "");
  }, [pipeline?.name, setNameInput]);

  const selectedNodeObj = useMemo(
    () => nodes.find((n) => n.id === selectedNode?.id) || null,
    [nodes, selectedNode?.id]
  );

  const togglePalette = useCallback(
    () => setPaletteOpen((prev) => !prev),
    []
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

      <PipelineToolbar
        paletteOpen={paletteOpen}
        onTogglePalette={togglePalette}
        editingName={editingName}
        nameInput={nameInput}
        onNameChange={setNameInput}
        onNameSave={onNameSaveAndClose}
        onNameCancel={onNameCancel}
        onStartEditing={() => setEditingName(true)}
        saving={saving}
        analyzing={analyzing}
        onSave={handleSave}
        onAnalyze={handleAnalyze}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onExport={handleExport}
        onImport={handleImport}
      />

      <div className="flex-1 flex relative overflow-hidden">
        <div className="absolute top-3 left-3 z-10">
          <NodePalette collapsed={!paletteOpen} />
        </div>

        <div className="flex-1" data-testid="pipeline-canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
            onConnect={handleConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onDragOver={onDragOver}
            onDrop={handleDrop}
            onInit={setRfInstance}
            nodeTypes={nodeTypes}
            fitView
            snapToGrid
            snapGrid={[15, 15]}
            defaultEdgeOptions={{ type: "smoothstep", animated: true }}
            proOptions={{ hideAttribution: true }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1}
              color={theme === "dark" ? "#334155" : "#cbd5e1"}
            />
            <Controls showInteractive={false} />
            <MiniMap
              nodeColor={(n) => {
                const cfg = NODE_TYPE_CONFIGS[n.type as keyof typeof NODE_TYPE_CONFIGS];
                return cfg?.color || "#475569";
              }}
              maskColor={theme === "dark" ? "rgba(3, 7, 18, 0.7)" : "rgba(248, 250, 252, 0.7)"}
              style={{ borderRadius: 8 }}
            />
          </ReactFlow>
        </div>

        <div className="absolute top-3 right-3 z-10 max-w-[calc(100vw-24px)] sm:max-w-none">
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
