import React from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import { Cpu, Sun, Moon, LogOut, User } from "lucide-react";

interface HeaderProps {
  title?: string;
  showBack?: boolean;
}

export default function Header({ title, showBack }: HeaderProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="h-14 glass-strong flex items-center justify-between px-6 z-50" data-testid="app-header">
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            data-testid="header-back-button"
            onClick={() => navigate("/")}
            className="w-8 h-8 rounded-lg bg-surface-subtle/50 hover:bg-surface-hover flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors mr-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
        )}
        <button
          data-testid="header-logo"
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
          <span className="font-heading text-sm font-bold text-slate-100 tracking-tight hidden sm:block">
            {title || "ML Pipeline Architect"}
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          data-testid="theme-toggle"
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg bg-surface-subtle/50 hover:bg-surface-hover flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-2 ml-2 pl-3 border-l border-slate-800">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-xs text-slate-400 hidden sm:block max-w-[120px] truncate">
            {user?.name}
          </span>
          <button
            data-testid="logout-button"
            onClick={logout}
            className="w-8 h-8 rounded-lg hover:bg-surface-hover flex items-center justify-center text-slate-500 hover:text-red-400 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
