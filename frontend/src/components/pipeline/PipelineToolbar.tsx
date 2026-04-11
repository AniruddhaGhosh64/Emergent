import React, { useRef } from "react";
import {
  Save, Play, PanelLeftClose, PanelLeftOpen,
  Pencil, Check, X, Undo2, Redo2,
  Download, Upload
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
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

export default function PipelineToolbar({
  paletteOpen, onTogglePalette,
  editingName, nameInput, onNameChange, onNameSave, onNameCancel, onStartEditing,
  saving, analyzing, onSave, onAnalyze,
  canUndo, canRedo, onUndo, onRedo,
  onExport, onImport,
}: PipelineToolbarProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
      e.target.value = "";
    }
  };

  return (
    <div className="h-12 glass-strong flex items-center justify-between px-2 sm:px-4 border-b border-slate-800/50">
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
        <button
          onClick={onTogglePalette}
          className="w-8 h-8 rounded-lg bg-surface-subtle/50 hover:bg-surface-hover flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors shrink-0"
          data-testid="toggle-palette"
          title="Toggle node palette"
        >
          {paletteOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
        </button>
        <div className="h-5 w-px bg-slate-800 hidden sm:block" />

        {/* Undo/Redo */}
        <div className="flex items-center gap-0.5">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="w-8 h-8 rounded-lg hover:bg-surface-hover flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-30 disabled:cursor-default"
            data-testid="undo-button"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="w-8 h-8 rounded-lg hover:bg-surface-hover flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-30 disabled:cursor-default"
            data-testid="redo-button"
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
        <div className="h-5 w-px bg-slate-800 hidden sm:block" />

        {/* Pipeline Name */}
        {editingName ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <input
              autoFocus
              value={nameInput}
              onChange={(e) => onNameChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onNameSave()}
              className="h-7 px-2 text-sm bg-surface border border-cyan-500/50 rounded-md text-slate-200 outline-none font-heading w-32 sm:w-48"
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
            className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-slate-100 transition-colors font-heading truncate min-w-0 max-w-[120px] sm:max-w-[200px]"
            data-testid="pipeline-name-edit"
          >
            <span className="truncate">{nameInput}</span>
            <Pencil className="w-3 h-3 text-slate-500 shrink-0" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Import/Export */}
        <input ref={fileRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" data-testid="import-file-input" />
        <button
          onClick={() => fileRef.current?.click()}
          className="w-8 h-8 rounded-lg hover:bg-surface-hover flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
          data-testid="import-pipeline-button"
          title="Import JSON"
        >
          <Upload className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onExport}
          className="w-8 h-8 rounded-lg hover:bg-surface-hover flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
          data-testid="export-pipeline-button"
          title="Export JSON"
        >
          <Download className="w-3.5 h-3.5" />
        </button>
        <div className="h-5 w-px bg-slate-800 hidden sm:block" />

        <button
          onClick={onSave}
          disabled={saving}
          className="h-8 px-2 sm:px-4 bg-surface-subtle hover:bg-surface-hover border border-slate-700 text-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
          data-testid="save-pipeline-button"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{saving ? "Saving..." : "Save"}</span>
        </button>
        <button
          onClick={onAnalyze}
          disabled={analyzing}
          className="h-8 px-2 sm:px-4 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50 active:scale-[0.97]"
          data-testid="analyze-pipeline-button"
        >
          <Play className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{analyzing ? "Analyzing..." : "Analyze"}</span>
        </button>
      </div>
    </div>
  );
}
