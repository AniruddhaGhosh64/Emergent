import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plus, Layers, Zap, Activity, Copy, Trash2,
  Database, Cpu, BarChart3, Clock, Search, X, Upload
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

type SortOption = "updated" | "name" | "nodes";

export default function Dashboard() {
  const navigate = useNavigate();
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [templates, setTemplates] = useState<Pipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("updated");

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

  useEffect(() => { fetchData(); }, [fetchData]);

  const filteredPipelines = useMemo(() => {
    let result = pipelines;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return [...result].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "nodes") return (b.nodes?.length || 0) - (a.nodes?.length || 0);
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [pipelines, search, sortBy]);

  const handleCreate = useCallback(async () => {
    try {
      const pipeline = await api.pipelines.create({ name: "Untitled Pipeline" });
      navigate(`/pipeline/${pipeline.id}`);
      toast.success("Pipeline created");
    } catch (err: any) { toast.error(err.message); }
  }, [navigate]);

  const handleClone = useCallback(async (id: string) => {
    try {
      const cloned = await api.pipelines.clone(id);
      setPipelines((p) => [cloned, ...p]);
      toast.success("Pipeline cloned");
    } catch (err: any) { toast.error(err.message); }
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await api.pipelines.delete(id);
      setPipelines((p) => p.filter((x) => x.id !== id));
      toast.success("Pipeline deleted");
    } catch (err: any) { toast.error(err.message); }
  }, []);

  const handleImportFromDashboard = useCallback(async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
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
        setPipelines((p) => [imported, ...p]);
        toast.success("Pipeline imported");
      } catch (err: any) {
        toast.error(err.message || "Import failed");
      }
    };
    input.click();
  }, []);

  const stats = {
    total: pipelines.length,
    nodes: pipelines.reduce((a, p) => a + (p.nodes?.length || 0), 0),
    recent: pipelines.filter((p) => Date.now() - new Date(p.updated_at).getTime() < 86400000).length,
  };

  return (
    <div className="min-h-screen bg-surface" data-testid="dashboard-page">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight mb-1">Dashboard</h1>
              <p className="text-slate-400 text-sm">Design and analyze your ML pipelines</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                data-testid="import-dashboard-button"
                onClick={handleImportFromDashboard}
                className="h-10 px-4 bg-surface-subtle hover:bg-surface-hover border border-slate-700 text-slate-200 font-medium rounded-lg flex items-center gap-2 transition-colors"
                title="Import from JSON"
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Import</span>
              </button>
              <button
                data-testid="create-pipeline-button"
                onClick={handleCreate}
                className="h-10 px-5 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg flex items-center gap-2 transition-colors active:scale-[0.97]"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden xs:inline">New Pipeline</span>
              </button>
            </div>
          </div>

          <StatsRow stats={stats} />

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                data-testid="search-pipelines-input"
                type="text"
                placeholder="Search pipelines..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-9 bg-surface-paper border border-slate-800 rounded-lg text-slate-200 placeholder-slate-600 text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  data-testid="clear-search-button"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {(["updated", "name", "nodes"] as SortOption[]).map((opt) => (
                <button
                  key={opt}
                  data-testid={`sort-${opt}`}
                  onClick={() => setSortBy(opt)}
                  className={`h-8 px-3 text-xs font-medium rounded-md transition-colors ${
                    sortBy === opt
                      ? "bg-cyan-600/20 text-cyan-400 border border-cyan-500/30"
                      : "bg-surface-subtle/50 text-slate-400 hover:text-slate-200 border border-transparent"
                  }`}
                >
                  {opt === "updated" ? "Recent" : opt === "name" ? "Name" : "Nodes"}
                </button>
              ))}
            </div>
          </div>

          {/* Pipelines */}
          <PipelineSection
            pipelines={filteredPipelines}
            loading={loading}
            navigate={navigate}
            onClone={handleClone}
            onDelete={handleDelete}
            onCreate={handleCreate}
            searchActive={search.length > 0}
          />

          <TemplateSection templates={templates} onClone={handleClone} />
        </motion.div>
      </main>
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
    <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-10">
      {items.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.05 }}
          className="glass rounded-xl p-3 sm:p-5 flex items-center gap-3 sm:gap-4"
          data-testid={`stat-card-${s.label.toLowerCase().replace(/\s/g, "-")}`}
        >
          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-surface-subtle flex items-center justify-center ${s.color} shrink-0`}>
            {s.icon}
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-2xl font-bold font-heading text-slate-100">{s.value}</p>
            <p className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider truncate">{s.label}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function PipelineSection({
  pipelines, loading, navigate, onClone, onDelete, onCreate, searchActive,
}: {
  pipelines: Pipeline[];
  loading: boolean;
  navigate: (path: string) => void;
  onClone: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
  searchActive: boolean;
}) {
  return (
    <section className="mb-12">
      <h2 className="font-heading text-lg font-semibold text-slate-200 mb-5 flex items-center gap-2">
        <Activity className="w-4 h-4 text-cyan-400" />
        Your Pipelines
        {searchActive && pipelines.length > 0 && (
          <span className="text-xs text-slate-500 font-normal ml-1">({pipelines.length} found)</span>
        )}
      </h2>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-xl h-40 sm:h-48 animate-pulse" />
          ))}
        </div>
      ) : pipelines.length === 0 ? (
        <div className="glass rounded-xl p-8 sm:p-12 text-center" data-testid="empty-pipelines-state">
          <Layers className="w-10 h-10 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-1">
            {searchActive ? "No matching pipelines" : "No pipelines yet"}
          </p>
          <p className="text-xs text-slate-500 mb-5">
            {searchActive ? "Try a different search term" : "Create one or try a sample template below"}
          </p>
          {!searchActive && (
            <button
              onClick={onCreate}
              className="h-9 px-4 bg-cyan-600/80 hover:bg-cyan-500 text-white text-sm font-medium rounded-lg transition-colors"
              data-testid="empty-state-create-button"
            >
              Create Pipeline
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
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
            <div className={`h-20 sm:h-24 bg-gradient-to-br ${THUMB_COLORS[t.thumbnail] || THUMB_COLORS.default} flex items-center justify-center`}>
              {THUMB_ICONS[t.thumbnail] || THUMB_ICONS.default}
            </div>
            <div className="p-3 sm:p-4">
              <h3 className="font-heading text-sm font-semibold text-slate-200 mb-1">{t.name}</h3>
              <p className="text-xs text-slate-500 line-clamp-2">{t.description}</p>
              <div className="mt-2 sm:mt-3 flex items-center gap-3 text-xs text-slate-500">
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
      <div className={`h-16 sm:h-20 bg-gradient-to-br ${THUMB_COLORS[thumb] || THUMB_COLORS.default} flex items-center justify-center relative`}>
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
      <div className="p-3 sm:p-4">
        <h3 className="font-heading text-sm font-semibold text-slate-200 mb-1 truncate">{pipeline.name}</h3>
        <p className="text-xs text-slate-500 line-clamp-1">{pipeline.description || "No description"}</p>
        <div className="mt-2 sm:mt-3 flex items-center gap-3 text-xs text-slate-500">
          <span>{pipeline.nodes?.length || 0} nodes</span>
          <span className="w-1 h-1 rounded-full bg-slate-600" />
          <span>{pipeline.edges?.length || 0} edges</span>
        </div>
      </div>
    </motion.div>
  );
}
