import React from "react";
import {
  Save, Play, PanelLeftClose, PanelLeftOpen,
  Pencil, Check, X
} from "lucide-react";

interface PipelineToolbarProps {
  paletteOpen: boolean;
  onTogglePalette: () => void;
  editingName: boolean;
  nameInput: string;
  onNameChange: (name: string) => void;
  onNameSave: () => void;
  onNameCancel: () => void;
  onStartEditing: () => void;
  saving: boolean;
  analyzing: boolean;
  onSave: () => void;
  onAnalyze: () => void;
}

export default function PipelineToolbar({
  paletteOpen, onTogglePalette,
  editingName, nameInput, onNameChange, onNameSave, onNameCancel, onStartEditing,
  saving, analyzing, onSave, onAnalyze,
}: PipelineToolbarProps) {
  return (
    <div className="h-12 glass-strong flex items-center justify-between px-4 border-b border-slate-800/50">
      <div className="flex items-center gap-3">
        <button
          onClick={onTogglePalette}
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
              onChange={(e) => onNameChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onNameSave()}
              className="h-7 px-2 text-sm bg-surface border border-cyan-500/50 rounded-md text-slate-200 outline-none font-heading"
              data-testid="pipeline-name-input"
            />
            <button onClick={onNameSave} className="text-cyan-400 hover:text-cyan-300" data-testid="name-save-button">
              <Check className="w-3.5 h-3.5" />
            </button>
            <button onClick={onNameCancel} className="text-slate-500 hover:text-slate-300" data-testid="name-cancel-button">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onStartEditing}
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
          onClick={onSave}
          disabled={saving}
          className="h-8 px-4 bg-surface-subtle hover:bg-surface-hover border border-slate-700 text-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
          data-testid="save-pipeline-button"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? "Saving..." : "Save"}
        </button>
        <button
          onClick={onAnalyze}
          disabled={analyzing}
          className="h-8 px-4 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50 active:scale-[0.97]"
          data-testid="analyze-pipeline-button"
        >
          <Play className="w-3.5 h-3.5" />
          {analyzing ? "Analyzing..." : "Analyze"}
        </button>
      </div>
    </div>
  );
}
