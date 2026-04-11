import React from "react";
import { Analysis } from "../../types";
import { motion } from "framer-motion";
import {
  X, AlertTriangle, AlertCircle, Info,
  Gauge, Clock, TrendingUp, DollarSign, Shield,
  ChevronRight
} from "lucide-react";

interface AnalysisReportProps {
  analysis: Analysis;
  onClose: () => void;
}

const READINESS_COLORS: Record<string, string> = {
  "Production Ready": "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  "Almost Ready": "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
  "Needs Work": "text-amber-400 bg-amber-500/10 border-amber-500/30",
  "Not Ready": "text-red-400 bg-red-500/10 border-red-500/30",
};

const LEVEL_COLORS: Record<string, string> = {
  Low: "text-emerald-400",
  Medium: "text-amber-400",
  High: "text-red-400",
};

const WARNING_ICONS: Record<string, React.ReactNode> = {
  error: <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />,
  warning: <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
  info: <Info className="w-3.5 h-3.5 text-blue-400 shrink-0" />,
};

const PRIORITY_COLORS: Record<string, string> = {
  high: "text-red-400 bg-red-500/10",
  medium: "text-amber-400 bg-amber-500/10",
  low: "text-blue-400 bg-blue-500/10",
};

export default function AnalysisReport({ analysis, onClose }: AnalysisReportProps) {
  const scoreColor =
    analysis.score >= 8 ? "text-emerald-400" :
    analysis.score >= 5 ? "text-amber-400" : "text-red-400";

  const scoreRingColor =
    analysis.score >= 8 ? "stroke-emerald-500" :
    analysis.score >= 5 ? "stroke-amber-500" : "stroke-red-500";

  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (analysis.score / 10) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="w-80 glass-strong rounded-xl overflow-hidden max-h-[calc(100vh-140px)] flex flex-col"
      data-testid="analysis-report"
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-800/50 flex items-center justify-between shrink-0">
        <h3 className="font-heading text-sm font-bold text-slate-100">Analysis Report</h3>
        <button
          onClick={onClose}
          className="w-6 h-6 rounded-md hover:bg-surface-hover flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors"
          data-testid="analysis-close-button"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="overflow-y-auto p-4 space-y-5 flex-1">
        {/* Score */}
        <div className="flex items-center gap-5" data-testid="analysis-score">
          <div className="relative w-24 h-24 shrink-0">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" strokeWidth="6" stroke="#1e293b" />
              <circle
                cx="50" cy="50" r="40" fill="none" strokeWidth="6"
                className={scoreRingColor}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                style={{ transition: "stroke-dashoffset 1s ease-out" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className={`text-2xl font-bold font-heading ${scoreColor}`}>{analysis.score}</span>
              <span className="text-[10px] text-slate-500">/10</span>
            </div>
          </div>
          <div>
            <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-medium border ${READINESS_COLORS[analysis.production_readiness] || ""}`}>
              {analysis.production_readiness}
            </span>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">{analysis.summary}</p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2.5" data-testid="analysis-metrics">
          {[
            { label: "Latency", value: analysis.latency, icon: <Clock className="w-3.5 h-3.5" />, color: LEVEL_COLORS[analysis.latency] },
            { label: "Scalability", value: analysis.scalability, icon: <TrendingUp className="w-3.5 h-3.5" />, color: LEVEL_COLORS[analysis.scalability] },
            { label: "Cost", value: analysis.cost_estimate, icon: <DollarSign className="w-3.5 h-3.5" />, color: "text-slate-300" },
            { label: "Readiness", value: analysis.production_readiness, icon: <Shield className="w-3.5 h-3.5" />, color: "text-slate-300" },
          ].map((m) => (
            <div key={m.label} className="p-2.5 rounded-lg bg-surface-subtle/50 border border-slate-800/50">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-slate-500">{m.icon}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">{m.label}</span>
              </div>
              <p className={`text-xs font-semibold ${m.color}`}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Node Breakdown */}
        {Object.keys(analysis.node_breakdown).length > 0 && (
          <div data-testid="analysis-node-breakdown">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-2">Node Breakdown</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(analysis.node_breakdown).map(([type, count]) => (
                <span key={type} className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-surface-subtle text-[10px] text-slate-400 border border-slate-800/50">
                  {type.replace(/_/g, " ")}
                  <span className="text-cyan-400 font-semibold">{count as number}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Warnings */}
        {analysis.warnings.length > 0 && (
          <div data-testid="analysis-warnings">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-2">Issues ({analysis.warnings.length})</p>
            <div className="space-y-1.5">
              {analysis.warnings.map((w, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-surface-subtle/50 border border-slate-800/50">
                  {WARNING_ICONS[w.type] || WARNING_ICONS.info}
                  <p className="text-xs text-slate-300">{w.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {analysis.recommendations.length > 0 && (
          <div data-testid="analysis-recommendations">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-2">
              Recommendations ({analysis.recommendations.length})
            </p>
            <div className="space-y-1.5">
              {analysis.recommendations.map((r, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-surface-subtle/50 border border-slate-800/50">
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] uppercase font-medium mb-0.5 ${PRIORITY_COLORS[r.priority] || ""}`}>
                      {r.priority}
                    </span>
                    <p className="text-xs text-slate-300">{r.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800/50">
          <div className="flex items-center justify-between text-[10px] text-slate-600">
            <span>{analysis.node_count} nodes, {analysis.edge_count} edges</span>
            <span>Analyzed {new Date(analysis.created_at).toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
