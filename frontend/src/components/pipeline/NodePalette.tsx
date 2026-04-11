import React from "react";
import { ALL_NODE_TYPES, NODE_TYPE_CONFIGS, NODE_ICONS } from "../../lib/nodeConfigs";
import { NodeType } from "../../types";

interface NodePaletteProps {
  collapsed: boolean;
}

export default function NodePalette({ collapsed }: NodePaletteProps) {
  const onDragStart = (e: React.DragEvent, nodeType: NodeType) => {
    e.dataTransfer.setData("application/reactflow", nodeType);
    e.dataTransfer.effectAllowed = "move";
  };

  if (collapsed) return null;

  return (
    <div
      className="w-44 sm:w-56 glass-strong rounded-xl p-2 sm:p-3 space-y-1 sm:space-y-1.5 overflow-y-auto max-h-[calc(100vh-180px)] sm:max-h-[calc(100vh-140px)] animate-slide-right"
      data-testid="node-palette"
    >
      <p className="text-[10px] uppercase tracking-widest text-slate-500 font-medium px-1 mb-1.5 sm:mb-2">
        Drag to Canvas
      </p>
      {ALL_NODE_TYPES.map((type) => {
        const cfg = NODE_TYPE_CONFIGS[type];
        const Icon = NODE_ICONS[cfg.icon];
        return (
          <div
            key={type}
            draggable
            onDragStart={(e) => onDragStart(e, type)}
            className="flex items-center gap-2 sm:gap-2.5 p-2 sm:p-2.5 rounded-lg bg-surface-subtle/50 hover:bg-surface-hover border border-transparent hover:border-slate-700 cursor-grab active:cursor-grabbing transition-colors group"
            data-testid={`palette-node-${type}`}
          >
            <div
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md flex items-center justify-center shrink-0 ${cfg.bgColor}`}
              style={{ borderLeft: `3px solid ${cfg.color}` }}
            >
              {Icon && <span style={{ color: cfg.color }}><Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" /></span>}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-slate-300 group-hover:text-slate-100 truncate transition-colors">
                {cfg.label}
              </p>
              <p className="text-[9px] sm:text-[10px] text-slate-500 truncate hidden sm:block">{cfg.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
