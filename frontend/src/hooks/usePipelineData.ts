import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Node, Edge, useNodesState, useEdgesState, addEdge, Connection } from "reactflow";
import toast from "react-hot-toast";
import { api } from "../api/client";
import { Pipeline, Analysis, NodeType } from "../types";
import { DEFAULT_NODE_CONFIGS, NODE_TYPE_CONFIGS } from "../lib/nodeConfigs";

export function usePipelineData(id: string | undefined) {
  const navigate = useNavigate();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [pipeline, setPipeline] = useState<Pipeline | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [nameInput, setNameInput] = useState("");

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const load = async () => {
      try {
        const p = await api.pipelines.get(id);
        if (cancelled) return;
        setPipeline(p);
        setNameInput(p.name);
        setNodes(p.nodes.map((n: any) => ({ ...n, type: n.type })));
        setEdges(p.edges.map((e: any) => ({ ...e, type: e.type || "smoothstep" })));
        try {
          const a = await api.analysis.get(id);
          if (!cancelled) setAnalysis(a);
        } catch (err) {
          console.debug("No cached analysis for pipeline:", id);
        }
      } catch (err: any) {
        if (!cancelled) {
          toast.error("Failed to load pipeline");
          navigate("/");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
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
    [setSelectedNode]
  );

  const onPaneClick = useCallback(
    () => setSelectedNode(null),
    [setSelectedNode]
  );

  const handleNodeUpdate = useCallback(
    (nodeId: string, data: any) => {
      setNodes((nds) =>
        nds.map((n) => (n.id === nodeId ? { ...n, data } : n))
      );
      setSelectedNode((prev) =>
        prev && prev.id === nodeId ? { ...prev, data } : prev
      );
    },
    [setNodes, setSelectedNode]
  );

  const handleSave = useCallback(async () => {
    if (!id) return;
    setSaving(true);
    try {
      const updated = await api.pipelines.update(id, {
        name: nameInput,
        nodes: nodes.map((n) => ({
          id: n.id, type: n.type, position: n.position, data: n.data,
        })),
        edges: edges.map((e) => ({
          id: e.id, source: e.source, target: e.target,
          type: e.type || "smoothstep", animated: e.animated || false,
        })),
      });
      setPipeline(updated);
      toast.success("Pipeline saved");
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }, [id, nameInput, nodes, edges]);

  const handleAnalyze = useCallback(async () => {
    if (!id) return;
    setAnalyzing(true);
    try {
      // Save first
      await api.pipelines.update(id, {
        name: nameInput,
        nodes: nodes.map((n) => ({
          id: n.id, type: n.type, position: n.position, data: n.data,
        })),
        edges: edges.map((e) => ({
          id: e.id, source: e.source, target: e.target,
          type: e.type || "smoothstep", animated: e.animated || false,
        })),
      });
      const result = await api.analysis.analyze(id);
      setAnalysis(result);
      setShowAnalysis(true);
      toast.success(`Score: ${result.score}/10`);
    } catch (err: any) {
      toast.error(err.message || "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  }, [id, nameInput, nodes, edges]);

  const handleNameSave = useCallback(async () => {
    if (id && nameInput !== pipeline?.name) {
      try {
        await api.pipelines.update(id, { name: nameInput });
      } catch (err: any) {
        console.error("Failed to update pipeline name:", err);
        toast.error("Failed to update name");
      }
    }
  }, [id, nameInput, pipeline?.name]);

  return {
    nodes, edges, onNodesChange, onEdgesChange,
    setNodes, setEdges, onConnect, onNodeClick, onPaneClick,
    pipeline, loading, saving, analyzing,
    analysis, showAnalysis, setShowAnalysis,
    selectedNode, setSelectedNode,
    nameInput, setNameInput,
    handleSave, handleAnalyze, handleNameSave, handleNodeUpdate,
  };
}

export function useNodeDrop(
  rfInstance: any,
  setNodes: (updater: (nds: Node[]) => Node[]) => void
) {
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData("application/reactflow") as NodeType;
      if (!type || !rfInstance) return;
      const position = rfInstance.screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      });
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
      setNodes((nds: Node[]) => [...nds, newNode]);
    },
    [rfInstance, setNodes]
  );

  return { onDragOver, onDrop };
}
