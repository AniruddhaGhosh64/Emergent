import React, { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { NODE_TYPE_CONFIGS, NODE_ICONS } from "../../lib/nodeConfigs";

function CustomNode({ data, selected, type }: NodeProps) {
  const config = NODE_TYPE_CONFIGS[type as keyof typeof NODE_TYPE_CONFIGS];
  if (!config) return null;

  const IconComponent = NODE_ICONS[config.icon];

  return (
    <div
      className={`
        min-w-[160px] rounded-lg border-2 transition-shadow
        ${selected ? "border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.35)]" : "border-slate-700 hover:border-slate-500"}
        bg-surface-paper
      `}
      data-testid={`flow-node-${type}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2.5 !h-2.5"
      />
      <div className="p-3">
        <div className="flex items-center gap-2.5 mb-1.5">
          <div
            className={`w-7 h-7 rounded-md flex items-center justify-center ${config.bgColor}`}
            style={{ borderLeft: `3px solid ${config.color}` }}
          >
            {IconComponent && <span style={{ color: config.color }}><IconComponent className="w-3.5 h-3.5" /></span>}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-200 truncate">{data.label}</p>
            <p className="text-[10px] text-slate-500">{config.description}</p>
          </div>
        </div>
        {data.config && Object.keys(data.config).length > 0 && (
          <div className="mt-2 pt-2 border-t border-slate-800 space-y-0.5">
            {Object.entries(data.config).slice(0, 3).map(([k, v]) => (
              <div key={k} className="flex justify-between text-[10px]">
                <span className="text-slate-500">{k.replace(/_/g, " ")}</span>
                <span className="text-slate-400 font-code truncate ml-2 max-w-[80px]">
                  {typeof v === "boolean" ? (v ? "yes" : "no") : Array.isArray(v) ? `[${v.length}]` : String(v)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2.5 !h-2.5"
      />
    </div>
  );
}

export default memo(CustomNode);
