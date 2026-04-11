import React from "react";
import { Node } from "reactflow";
import { NODE_TYPE_CONFIGS, NODE_ICONS, DEFAULT_NODE_CONFIGS } from "../../lib/nodeConfigs";
import { NodeType } from "../../types";
import { X } from "lucide-react";

interface ConfigPanelProps {
  node: Node | null;
  onClose: () => void;
  onUpdate: (nodeId: string, data: any) => void;
}

export default function ConfigPanel({ node, onClose, onUpdate }: ConfigPanelProps) {
  if (!node) return null;

  const nodeType = node.type as NodeType;
  const cfg = NODE_TYPE_CONFIGS[nodeType];
  if (!cfg) return null;

  const Icon = NODE_ICONS[cfg.icon];
  const config = node.data?.config || {};
  const defaults = DEFAULT_NODE_CONFIGS[nodeType] || {};
  const mergedConfig = { ...defaults, ...config };

  const handleConfigChange = (key: string, value: any) => {
    const newConfig = { ...mergedConfig, [key]: value };
    onUpdate(node.id, { ...node.data, config: newConfig });
  };

  const handleLabelChange = (label: string) => {
    onUpdate(node.id, { ...node.data, label });
  };

  return (
    <div
      className="w-64 sm:w-72 glass-strong rounded-xl p-3 sm:p-4 overflow-y-auto max-h-[calc(100vh-180px)] sm:max-h-[calc(100vh-140px)] animate-slide-right"
      data-testid="config-panel"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-md flex items-center justify-center ${cfg.bgColor}`}
            style={{ borderLeft: `3px solid ${cfg.color}` }}
          >
            {Icon && <span style={{ color: cfg.color }}><Icon className="w-3.5 h-3.5" /></span>}
          </div>
          <h3 className="font-heading text-sm font-semibold text-slate-200">{cfg.label}</h3>
        </div>
        <button
          onClick={onClose}
          className="w-6 h-6 rounded-md hover:bg-surface-hover flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors"
          data-testid="config-panel-close"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-500 mb-1.5">Node Label</label>
          <input
            data-testid="config-label-input"
            type="text"
            value={node.data?.label || ""}
            onChange={(e) => handleLabelChange(e.target.value)}
            className="w-full h-9 px-3 text-xs bg-surface border border-slate-800 rounded-lg text-slate-200 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-colors"
          />
        </div>

        <div className="pt-2 border-t border-slate-800">
          <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-3">Configuration</p>
          <div className="space-y-3">
            {Object.entries(mergedConfig).map(([key, value]) => (
              <ConfigField
                key={key}
                fieldKey={key}
                value={value}
                onChange={(v) => handleConfigChange(key, v)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ConfigField({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: string;
  value: any;
  onChange: (v: any) => void;
}) {
  const label = fieldKey.replace(/_/g, " ");

  if (typeof value === "boolean") {
    return (
      <div className="flex items-center justify-between">
        <label className="text-xs text-slate-400 capitalize">{label}</label>
        <button
          onClick={() => onChange(!value)}
          className={`w-9 h-5 rounded-full transition-colors relative ${value ? "bg-cyan-600" : "bg-slate-700"}`}
          data-testid={`config-toggle-${fieldKey}`}
        >
          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${value ? "left-[18px]" : "left-0.5"}`} />
        </button>
      </div>
    );
  }

  if (typeof value === "number") {
    return (
      <div>
        <label className="block text-xs text-slate-400 capitalize mb-1">{label}</label>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-8 px-2.5 text-xs bg-surface border border-slate-800 rounded-md text-slate-200 focus:border-cyan-500 outline-none font-code"
          data-testid={`config-input-${fieldKey}`}
        />
      </div>
    );
  }

  if (Array.isArray(value)) {
    return (
      <div>
        <label className="block text-xs text-slate-400 capitalize mb-1">{label}</label>
        <input
          type="text"
          value={value.join(", ")}
          onChange={(e) => onChange(e.target.value.split(",").map((s: string) => s.trim()))}
          className="w-full h-8 px-2.5 text-xs bg-surface border border-slate-800 rounded-md text-slate-200 focus:border-cyan-500 outline-none font-code"
          data-testid={`config-input-${fieldKey}`}
        />
      </div>
    );
  }

  return (
    <div>
      <label className="block text-xs text-slate-400 capitalize mb-1">{label}</label>
      <input
        type="text"
        value={String(value)}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-8 px-2.5 text-xs bg-surface border border-slate-800 rounded-md text-slate-200 focus:border-cyan-500 outline-none font-code"
        data-testid={`config-input-${fieldKey}`}
      />
    </div>
  );
}
