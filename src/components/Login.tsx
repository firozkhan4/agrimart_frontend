import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Leaf,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  ShoppingCart,
  Eye,
  EyeOff,
  User as UserIcon,
} from "lucide-react";
import type { User } from "../types";

interface LoginProps {
  onLogin: (user: User) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<"admin" | "user">("user");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const body = isRegister
        ? { email, password, role, displayName }
        : { email, password };

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}` + endpoint,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      if (isRegister) {
        setIsRegister(false);
        setRole("user");
        setError("Registration successful! Please login.");
      } else {
        // Enforce role-based login: if user picks "User" tab but is actually an "Admin", deny.
        if (data.user.role !== role) {
          throw new Error(
            `Invalid credentials for ${role === "admin" ? "Admin" : "User"} login.`,
          );
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        onLogin(data.user);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen ${role === "admin" ? "bg-slate-900 border-slate-700" : "bg-slate-50 border-slate-100"} flex items-center justify-center p-4 font-sans transition-colors duration-500`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <div
            className={`inline-flex items-center justify-center p-3 ${role === "admin" ? "bg-emerald-500" : "bg-primary"} rounded-2xl mb-4 shadow-xl`}
          >
            {role === "admin" ? (
              <ShieldCheck className="w-8 h-8 text-white" />
            ) : (
              <Leaf className="w-8 h-8 text-white" />
            )}
          </div>
          <h1
            className={`text-4xl font-black ${role === "admin" ? "text-white" : "text-slate-900"} tracking-tighter`}
          >
            Agri
            <span
              className={role === "admin" ? "text-emerald-400" : "text-primary"}
            >
              Mart
            </span>
          </h1>
          <p
            className={`${role === "admin" ? "text-slate-400" : "text-slate-500"} mt-2 font-medium`}
          >
            {role === "admin"
              ? "Control Panel Access"
              : "Smart Agriculture Store"}
          </p>
        </div>

        <div
          className={`${role === "admin" ? "bg-slate-800 border-slate-700 shadow-emerald-500/5" : "bg-white border-slate-100 shadow-xl"} p-8 rounded-3xl border transition-all duration-300`}
        >
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`mb-6 p-4 rounded-xl text-sm font-bold border ${
                error.includes("successful")
                  ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                  : "bg-red-50 border-red-100 text-red-600"
              }`}
            >
              {error}
            </motion.div>
          )}

          <div
            className={`flex ${role === "admin" ? "bg-slate-900" : "bg-slate-100"} p-1 rounded-2xl mb-8`}
          >
            <button
              onClick={() => setRole("user")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                role === "user"
                  ? "bg-white text-primary shadow-sm scale-100"
                  : "text-slate-500 hover:text-slate-400 opacity-60"
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              Store
            </button>
            <button
              onClick={() => setRole("admin")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                role === "admin"
                  ? "bg-emerald-500 text-white shadow-lg"
                  : "text-slate-500 hover:text-slate-400 opacity-60"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <div>
                <label
                  className={`block text-[10px] font-black uppercase tracking-widest ${role === "admin" ? "text-slate-400" : "text-slate-500"} mb-2 ml-1`}
                >
                  Full Name
                </label>
                <div className="relative group">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 transition-colors group-focus-within:text-primary" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    className={`w-full pl-12 pr-4 py-4 ${role === "admin" ? "bg-slate-900 border-slate-700 text-white focus:ring-emerald-500/20" : "bg-slate-50 border-slate-200 text-slate-900 focus:ring-primary/20"} border rounded-2xl outline-none focus:ring-4 transition-all font-medium`}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div>
              <label
                className={`block text-[10px] font-black uppercase tracking-widest ${role === "admin" ? "text-slate-400" : "text-slate-500"} mb-2 ml-1`}
              >
                Email Address
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 transition-colors group-focus-within:text-primary" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  className={`w-full pl-12 pr-4 py-4 ${role === "admin" ? "bg-slate-900 border-slate-700 text-white focus:ring-emerald-500/20" : "bg-slate-50 border-slate-200 text-slate-900 focus:ring-primary/20"} border rounded-2xl outline-none focus:ring-4 transition-all font-medium`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label
                className={`block text-[10px] font-black uppercase tracking-widest ${role === "admin" ? "text-slate-400" : "text-slate-500"} mb-2 ml-1`}
              >
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 transition-colors group-focus-within:text-primary" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  className={`w-full pl-12 pr-12 py-4 ${role === "admin" ? "bg-slate-900 border-slate-700 text-white focus:ring-emerald-500/20" : "bg-slate-50 border-slate-200 text-slate-900 focus:ring-primary/20"} border rounded-2xl outline-none focus:ring-4 transition-all font-medium`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full transition-all duration-300 ${
                role === "admin"
                  ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20"
                  : "bg-primary hover:bg-opacity-90 shadow-primary/20"
              } text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 disabled:opacity-70 disabled:grayscale`}
            >
              {isLoading ? (
                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isRegister
                    ? "Create Account"
                    : `Sign In to ${role === "admin" ? "Dashboard" : "Store"}`}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div
            className={`mt-8 pt-8 border-t ${role === "admin" ? "border-slate-700" : "border-slate-100"} text-center`}
          >
            <p className="text-slate-500 text-sm font-medium">
              {isRegister ? "Already registered?" : "Need an account?"}
              <button
                onClick={() => setIsRegister(!isRegister)}
                className={`${role === "admin" ? "text-emerald-400" : "text-primary"} font-black uppercase tracking-tighter text-xs ml-2 hover:underline decoration-2 underline-offset-4`}
              >
                {isRegister ? "Login" : "Join AgriMart"}
              </button>
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 mt-8">
          <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/10 backdrop-blur-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              Verified Secure Portal
            </span>
          </div>

          <div className="flex items-center gap-3 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500 cursor-default">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
              Payments Secured by
            </span>
            <div className="flex items-center gap-1.5 bg-slate-800/10 px-2 py-1 rounded-md border border-slate-700/10">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-[11px] font-black text-slate-400 tracking-tighter">
                Razorpay
              </span>
            </div>
          </div>

          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
            © 2026 AgriMart Platform • Secure Node
          </p>
        </div>
      </motion.div>
    </div>
  );
}
