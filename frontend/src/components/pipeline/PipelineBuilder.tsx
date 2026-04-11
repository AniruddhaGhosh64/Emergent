import React, { useState, useMemo, useCallback } from "react";
import { useParams } from "react-router-dom";
import ReactFlow, {
  Controls, MiniMap, Background, BackgroundVariant,
  ReactFlowProvider, ReactFlowInstance,
} from "reactflow";
import "reactflow/dist/style.css";
import { NODE_TYPE_CONFIGS } from "../../lib/nodeConfigs";
import Header from "../layout/Header";
import NodePalette from "./NodePalette";
import ConfigPanel from "./ConfigPanel";
import CustomNode from "./CustomNode";
import PipelineToolbar from "./PipelineToolbar";
import AnalysisReport from "../analysis/AnalysisReport";
import { usePipelineData, useNodeDrop } from "../../hooks/usePipelineData";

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
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(true);
  const [editingName, setEditingName] = useState(false);

  const {
    nodes, edges, onNodesChange, onEdgesChange,
    setNodes, onConnect, onNodeClick, onPaneClick,
    pipeline, loading, saving, analyzing,
    analysis, showAnalysis, setShowAnalysis,
    selectedNode, setSelectedNode,
    nameInput, setNameInput,
    handleSave, handleAnalyze, handleNameSave, handleNodeUpdate,
  } = usePipelineData(id);

  const { onDragOver, onDrop } = useNodeDrop(rfInstance, setNodes);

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
      />

      <div className="flex-1 flex relative overflow-hidden">
        <div className="absolute top-3 left-3 z-10">
          <NodePalette collapsed={!paletteOpen} />
        </div>

        <div className="flex-1" data-testid="pipeline-canvas">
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
