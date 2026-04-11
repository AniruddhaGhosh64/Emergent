import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { motion } from "framer-motion";
import { Cpu, Eye, EyeOff, ArrowRight, Zap } from "lucide-react";
import toast from "react-hot-toast";

export default function AuthPage() {
  const { login, register, guestLogin } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
        toast.success("Welcome back!");
      } else {
        await register(email, password, name);
        toast.success("Account created!");
      }
    } catch (err: any) {
      toast.error(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = async () => {
    setLoading(true);
    try {
      await guestLogin();
      toast.success("Welcome! Sample pipelines loaded.");
    } catch (err: any) {
      toast.error(err.message || "Guest login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex" data-testid="auth-page">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/40 via-surface to-purple-950/30" />
        <div className="absolute inset-0 dot-pattern opacity-30" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 px-16 max-w-xl"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <Cpu className="w-6 h-6 text-cyan-400" />
            </div>
            <h1 className="font-heading text-3xl font-bold text-slate-100 tracking-tight">
              ML Pipeline Architect
            </h1>
          </div>
          <p className="text-lg text-slate-400 leading-relaxed mb-10">
            Design, visualize, and analyze machine learning system pipelines.
            Get instant feedback on latency, scalability, cost, and production readiness.
          </p>
          <div className="space-y-4">
            {["Drag-and-drop pipeline builder", "Rule-based instant analysis", "Production readiness scoring"].map((f, i) => (
              <motion.div
                key={f}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.15 }}
                className="flex items-center gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span className="text-slate-300 text-sm">{f}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <Cpu className="w-5 h-5 text-cyan-400" />
            </div>
            <h1 className="font-heading text-xl font-bold text-slate-100">ML Pipeline Architect</h1>
          </div>

          <h2 className="font-heading text-2xl font-bold text-slate-100 mb-2">
            {mode === "login" ? "Sign in" : "Create account"}
          </h2>
          <p className="text-slate-400 text-sm mb-8">
            {mode === "login" ? "Welcome back. Enter your credentials." : "Start building ML pipelines today."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Name</label>
                <input
                  data-testid="auth-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  required
                  className="w-full h-11 px-4 bg-surface-paper border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-colors"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Email</label>
              <input
                data-testid="auth-email-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full h-11 px-4 bg-surface-paper border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <input
                  data-testid="auth-password-input"
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  className="w-full h-11 px-4 pr-11 bg-surface-paper border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  data-testid="toggle-password-visibility"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              data-testid="auth-submit-button"
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {mode === "login" ? "Sign in" : "Create account"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-xs text-slate-500 uppercase tracking-wider">or</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <button
            data-testid="guest-login-button"
            onClick={handleGuest}
            disabled={loading}
            className="mt-6 w-full h-11 bg-surface-paper border border-slate-700 hover:border-cyan-500/50 text-slate-200 font-medium rounded-lg flex items-center justify-center gap-2 transition-colors active:scale-[0.98] disabled:opacity-50"
          >
            <Zap className="w-4 h-4 text-cyan-400" />
            Try as Guest
          </button>

          {mode === "login" && (
            <p className="mt-6 text-center text-xs text-slate-500">
              Demo: <span className="font-code text-cyan-400/70">demo@mlpipeline.dev</span> / <span className="font-code text-cyan-400/70">demo1234</span>
            </p>
          )}

          <p className="mt-6 text-center text-sm text-slate-400">
            {mode === "login" ? "No account?" : "Already have an account?"}{" "}
            <button
              data-testid="auth-toggle-mode"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
