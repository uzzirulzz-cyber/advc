"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Lock, User, Globe, Eye, EyeOff, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "./auth-context";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  initialMode?: "login" | "signup";
}

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany",
  "France", "Japan", "Singapore", "United Arab Emirates", "India",
  "Pakistan", "Bangladesh", "Malaysia", "Philippines", "Vietnam",
  "Thailand", "South Korea", "China", "Brazil", "Mexico",
  "South Africa", "Nigeria", "Kenya", "Saudi Arabia", "Qatar",
  "Oman", "Kuwait", "Turkey", "Indonesia", "Sri Lanka", "Nepal",
];

export function AuthModal({ open, onClose, initialMode = "login" }: AuthModalProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError(null);
      setSuccess(null);
    }
  }, [open, initialMode]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === "login") {
        const result = await login(email, password);
        if (!result.ok) {
          setError(result.error ?? "Login failed.");
        } else {
          setSuccess("Logged in successfully!");
          setTimeout(() => onClose(), 800);
        }
      } else {
        if (password.length < 8) {
          setError("Password must be at least 8 characters.");
          setLoading(false);
          return;
        }
        const result = await register({ name, email, password, country });
        if (!result.ok) {
          setError(result.error ?? "Registration failed.");
        } else {
          setSuccess("Account created successfully!");
          setTimeout(() => onClose(), 800);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md x-panel-elevated rounded-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="relative px-6 pt-6 pb-4 border-b border-border/60">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_0_20px_rgba(247,181,0,0.3)]">
                  <span className="text-black font-black text-lg">N</span>
                </div>
                <div>
                  <div className="text-lg font-bold tracking-tight">
                    NEX<span className="text-amber-400">TRADE</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
                    {mode === "login" ? "Welcome back" : "Create your account"}
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-accent/40 transition-colors"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Mode tabs */}
            <div className="px-6 pt-4">
              <div className="grid grid-cols-2 gap-1 p-1 bg-card/40 rounded-lg">
                <button
                  onClick={() => { setMode("login"); setError(null); setSuccess(null); }}
                  className={`py-2 rounded-md text-sm font-medium transition-colors ${
                    mode === "login" ? "bg-amber-500/15 text-amber-400" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setMode("signup"); setError(null); setSuccess(null); }}
                  className={`py-2 rounded-md text-sm font-medium transition-colors ${
                    mode === "signup" ? "bg-amber-500/15 text-amber-400" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-6 py-4 space-y-3">
              {mode === "signup" && (
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Full Name</label>
                  <div className="relative mt-1">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full h-10 pl-9 pr-3 rounded-lg bg-card/60 border border-border/60 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/50 transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Email Address</label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="w-full h-10 pl-9 pr-3 rounded-lg bg-card/60 border border-border/60 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/50 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Password</label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "signup" ? "Min. 8 characters" : "Enter password"}
                    required
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    className="w-full h-10 pl-9 pr-9 rounded-lg bg-card/60 border border-border/60 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-amber-500/50 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {mode === "signup" && password && password.length < 8 && (
                  <div className="mt-1 text-[10px] text-amber-400">Password must be at least 8 characters.</div>
                )}
              </div>

              {mode === "signup" && (
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Country</label>
                  <div className="relative mt-1">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 rounded-lg bg-card/60 border border-border/60 text-sm focus:outline-none focus:border-amber-500/50 transition-colors appearance-none"
                    >
                      <option value="">Select country (optional)</option>
                      {COUNTRIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Error / Success messages */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="flex items-center gap-2 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs"
                  >
                    <AlertCircle className="size-4 shrink-0" />
                    {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="flex items-center gap-2 p-2.5 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-xs"
                  >
                    <CheckCircle2 className="size-4 shrink-0" />
                    {success}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={loading || (mode === "signup" && password.length < 8)}
                className="w-full h-10 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {mode === "login" ? "Signing in..." : "Creating account..."}
                  </>
                ) : (
                  mode === "login" ? "Sign In" : "Create Account"
                )}
              </button>

              {mode === "login" && (
                <div className="text-center">
                  <button type="button" className="text-[11px] text-muted-foreground hover:text-amber-400 transition-colors">
                    Forgot password?
                  </button>
                </div>
              )}

              {/* Toggle mode link */}
              <div className="text-center text-xs text-muted-foreground pt-2">
                {mode === "login" ? (
                  <>
                    Don&apos;t have an account?{" "}
                    <button type="button" onClick={() => { setMode("signup"); setError(null); }} className="text-amber-400 hover:text-amber-300 font-medium">
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button type="button" onClick={() => { setMode("login"); setError(null); }} className="text-amber-400 hover:text-amber-300 font-medium">
                      Sign in
                    </button>
                  </>
                )}
              </div>

              {mode === "signup" && (
                <div className="text-[10px] text-muted-foreground text-center pt-1 leading-relaxed">
                  By creating an account, you agree to NEXTRADE&apos;s{" "}
                  <a href="#" className="underline hover:text-foreground">Terms of Service</a> and{" "}
                  <a href="#" className="underline hover:text-foreground">Privacy Policy</a>.
                </div>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
