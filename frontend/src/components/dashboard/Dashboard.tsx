import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plus, Layers, Zap, Activity, Copy, Trash2,
  Database, Cpu, BarChart3, Clock
} from "lucide-react";
import { api } from "../../api/client";
import { Pipeline } from "../../types";
import Header from "../layout/Header";
import toast from "react-hot-toast";

const THUMB_COLORS: Record<string, string> = {
  batch: "from-emerald-500/20 to-cyan-500/10",
  realtime: "from-purple-500/20 to-blue-500/10",
  rag: "from-amber-500/20 to-rose-500/10",
  default: "from-slate-500/20 to-slate-600/10",
};

const THUMB_ICONS: Record<string, React.ReactNode> = {
  batch: <Database className="w-8 h-8 text-emerald-400/60" />,
  realtime: <Zap className="w-8 h-8 text-purple-400/60" />,
  rag: <Cpu className="w-8 h-8 text-amber-400/60" />,
  default: <Layers className="w-8 h-8 text-slate-400/40" />,
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [templates, setTemplates] = useState<Pipeline[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [pList, tList] = await Promise.all([
        api.pipelines.list(),
        api.pipelines.templates(),
      ]);
      setPipelines(pList);
      setTemplates(tList);
    } catch (err: any) {
      toast.error("Failed to load pipelines");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreate = useCallback(async () => {
    try {
      const pipeline = await api.pipelines.create({ name: "Untitled Pipeline" });
      navigate(`/pipeline/${pipeline.id}`);
      toast.success("Pipeline created");
    } catch (err: any) {
      toast.error(err.message);
    }
  }, [navigate]);

  const handleClone = useCallback(async (id: string) => {
    try {
      const cloned = await api.pipelines.clone(id);
      setPipelines((p) => [cloned, ...p]);
      toast.success("Pipeline cloned");
    } catch (err: any) {
      toast.error(err.message);
    }
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await api.pipelines.delete(id);
      setPipelines((p) => p.filter((x) => x.id !== id));
      toast.success("Pipeline deleted");
    } catch (err: any) {
      toast.error(err.message);
    }
  }, []);

  const stats = {
    total: pipelines.length,
    nodes: pipelines.reduce((a, p) => a + (p.nodes?.length || 0), 0),
    recent: pipelines.filter((p) => {
      const d = new Date(p.updated_at);
      return Date.now() - d.getTime() < 86400000;
    }).length,
  };

  return (
    <div className="min-h-screen bg-surface" data-testid="dashboard-page">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <DashboardHeader onCreatePipeline={handleCreate} />
          <StatsRow stats={stats} />
          <PipelineSection
            pipelines={pipelines}
            loading={loading}
            navigate={navigate}
            onClone={handleClone}
            onDelete={handleDelete}
            onCreate={handleCreate}
          />
          <TemplateSection templates={templates} onClone={handleClone} />
        </motion.div>
      </main>
    </div>
  );
}

function DashboardHeader({ onCreatePipeline }: { onCreatePipeline: () => void }) {
  return (
    <div className="flex items-end justify-between mb-10">
      <div>
        <h1 className="font-heading text-3xl font-bold text-slate-100 tracking-tight mb-1">Dashboard</h1>
        <p className="text-slate-400 text-sm">Design and analyze your ML pipelines</p>
      </div>
      <button
        data-testid="create-pipeline-button"
        onClick={onCreatePipeline}
        className="h-10 px-5 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg flex items-center gap-2 transition-colors active:scale-[0.97]"
      >
        <Plus className="w-4 h-4" />
        New Pipeline
      </button>
    </div>
  );
}

function StatsRow({ stats }: { stats: { total: number; nodes: number; recent: number } }) {
  const items = [
    { label: "Pipelines", value: stats.total, icon: <Layers className="w-4 h-4" />, color: "text-cyan-400" },
    { label: "Total Nodes", value: stats.nodes, icon: <BarChart3 className="w-4 h-4" />, color: "text-purple-400" },
    { label: "Updated Today", value: stats.recent, icon: <Clock className="w-4 h-4" />, color: "text-emerald-400" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
      {items.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.05 }}
          className="glass rounded-xl p-5 flex items-center gap-4"
          data-testid={`stat-card-${s.label.toLowerCase().replace(/\s/g, "-")}`}
        >
          <div className={`w-10 h-10 rounded-lg bg-surface-subtle flex items-center justify-center ${s.color}`}>
            {s.icon}
          </div>
          <div>
            <p className="text-2xl font-bold font-heading text-slate-100">{s.value}</p>
            <p className="text-xs text-slate-500 uppercase tracking-wider">{s.label}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function PipelineSection({
  pipelines, loading, navigate, onClone, onDelete, onCreate,
}: {
  pipelines: Pipeline[];
  loading: boolean;
  navigate: (path: string) => void;
  onClone: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}) {
  return (
    <section className="mb-12">
      <h2 className="font-heading text-lg font-semibold text-slate-200 mb-5 flex items-center gap-2">
        <Activity className="w-4 h-4 text-cyan-400" />
        Your Pipelines
      </h2>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-xl h-48 animate-pulse" />
          ))}
        </div>
      ) : pipelines.length === 0 ? (
        <div className="glass rounded-xl p-12 text-center" data-testid="empty-pipelines-state">
          <Layers className="w-10 h-10 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-1">No pipelines yet</p>
          <p className="text-xs text-slate-500 mb-5">Create one or try a sample template below</p>
          <button
            onClick={onCreate}
            className="h-9 px-4 bg-cyan-600/80 hover:bg-cyan-500 text-white text-sm font-medium rounded-lg transition-colors"
            data-testid="empty-state-create-button"
          >
            Create Pipeline
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pipelines.map((p, i) => (
            <PipelineCard
              key={p.id}
              pipeline={p}
              index={i}
              onOpen={() => navigate(`/pipeline/${p.id}`)}
              onClone={() => onClone(p.id)}
              onDelete={() => onDelete(p.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function TemplateSection({ templates, onClone }: { templates: Pipeline[]; onClone: (id: string) => void }) {
  if (templates.length === 0) return null;

  return (
    <section>
      <h2 className="font-heading text-lg font-semibold text-slate-200 mb-5 flex items-center gap-2">
        <Zap className="w-4 h-4 text-amber-400" />
        Sample Templates
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {templates.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
            className="glass rounded-xl overflow-hidden group hover:border-amber-500/30 transition-colors cursor-pointer"
            onClick={() => onClone(t.id)}
            data-testid={`template-card-${t.id}`}
          >
            <div className={`h-24 bg-gradient-to-br ${THUMB_COLORS[t.thumbnail] || THUMB_COLORS.default} flex items-center justify-center`}>
              {THUMB_ICONS[t.thumbnail] || THUMB_ICONS.default}
            </div>
            <div className="p-4">
              <h3 className="font-heading text-sm font-semibold text-slate-200 mb-1">{t.name}</h3>
              <p className="text-xs text-slate-500 line-clamp-2">{t.description}</p>
              <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                <span>{t.nodes?.length || 0} nodes</span>
                <span className="w-1 h-1 rounded-full bg-slate-600" />
                <span>{t.edges?.length || 0} edges</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function PipelineCard({
  pipeline, index, onOpen, onClone, onDelete,
}: {
  pipeline: Pipeline;
  index: number;
  onOpen: () => void;
  onClone: () => void;
  onDelete: () => void;
}) {
  const thumb = pipeline.thumbnail || "default";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.05 }}
      className="glass rounded-xl overflow-hidden group hover:border-cyan-500/30 transition-colors cursor-pointer"
      onClick={onOpen}
      data-testid={`pipeline-card-${pipeline.id}`}
    >
      <div className={`h-20 bg-gradient-to-br ${THUMB_COLORS[thumb] || THUMB_COLORS.default} flex items-center justify-center relative`}>
        {THUMB_ICONS[thumb] || THUMB_ICONS.default}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onClone(); }}
            className="w-7 h-7 rounded-md bg-surface/80 hover:bg-surface-subtle flex items-center justify-center text-slate-400 hover:text-cyan-400 transition-colors"
            data-testid={`clone-pipeline-${pipeline.id}`}
            title="Clone"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="w-7 h-7 rounded-md bg-surface/80 hover:bg-surface-subtle flex items-center justify-center text-slate-400 hover:text-red-400 transition-colors"
            data-testid={`delete-pipeline-${pipeline.id}`}
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-heading text-sm font-semibold text-slate-200 mb-1 truncate">{pipeline.name}</h3>
        <p className="text-xs text-slate-500 line-clamp-1">{pipeline.description || "No description"}</p>
        <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
          <span>{pipeline.nodes?.length || 0} nodes</span>
          <span className="w-1 h-1 rounded-full bg-slate-600" />
          <span>{pipeline.edges?.length || 0} edges</span>
        </div>
      </div>
    </motion.div>
  );
}
