import React, { useState, useMemo } from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  TrendingUp,
  Package,
  Leaf,
  LogOut,
  User as UserIcon,
  Menu,
  X,
  FileDown,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { User } from "../types";

interface DashboardHeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onExport: () => void;
  user: User;
  onLogout: () => void;
  cartCount: number;
}

const NAV_CONFIG = [
  { id: "dashboard", label: "Market", icon: LayoutDashboard },
  { id: "inventory", label: "Inventory", icon: Package, adminOnly: true },
  { id: "analytics", label: "Insights", icon: TrendingUp, adminOnly: true },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "cart", label: "Cart", icon: ShoppingCart, userOnly: true },
];

export default function DashboardHeader({
  currentView,
  onViewChange,
  onExport,
  user,
  onLogout,
  cartCount,
}: DashboardHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Memoize navigation based on role to prevent flickering/recalculation
  const filteredNav = useMemo(() => {
    return NAV_CONFIG.filter((item) => {
      if (item.adminOnly && user.role !== "admin") return false;
      if (item.userOnly && user.role !== "user") return false;
      return true;
    });
  }, [user.role]);

  const handleNavClick = (id: string) => {
    onViewChange(id);
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Brand Logo */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => handleNavClick("dashboard")}
          >
            <div className="bg-emerald-600 p-2 rounded-xl shadow-lg shadow-emerald-200 group-hover:bg-emerald-500 transition-colors">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">
              Agri<span className="text-emerald-600">Mart</span>
            </span>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {filteredNav.map((item) => (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentView === item.id
                    ? "text-emerald-700 bg-emerald-50"
                    : "text-slate-500 hover:text-emerald-600 hover:bg-slate-50"
                }`}
              >
                <item.icon
                  className={`w-4 h-4 ${currentView === item.id ? "animate-pulse" : ""}`}
                />
                {item.label}
                {item.id === "cart" && cartCount > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* User Profile Summary (Desktop) */}
            <div className="hidden lg:flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900 leading-none">
                  {user.displayName || "Farmer"}
                </p>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block uppercase tracking-wider ${
                    user.role === "admin"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <div className="w-9 h-9 bg-slate-100 rounded-full border-2 border-white shadow-sm flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-slate-500" />
              </div>
            </div>

            <div className="flex items-center gap-1.5 ml-2">
              {user.role === "admin" && (
                <button
                  onClick={onExport}
                  className="hidden sm:flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-all shadow-sm"
                >
                  <FileDown className="w-4 h-4" />
                  Export
                </button>
              )}

              <button
                onClick={onLogout}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>

              {/* Mobile Toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
              >
                {isMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 top-16 bg-slate-900/40 backdrop-blur-sm md:hidden z-40"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-16 bottom-0 w-72 bg-white shadow-2xl md:hidden z-50 flex flex-col"
            >
              <div className="p-6 flex-1">
                {/* User Info Header */}
                <div className="flex items-center gap-4 mb-8 p-4 bg-slate-50 rounded-2xl">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 leading-tight">
                      {user.displayName || "Farmer"}
                    </p>
                    <p className="text-xs font-medium text-slate-500">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  {filteredNav.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
                        currentView === item.id
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-200 font-bold"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.id === "cart" && cartCount > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${currentView === item.id ? "bg-white text-emerald-600" : "bg-emerald-600 text-white"}`}
                        >
                          {cartCount}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                {user.role === "admin" && (
                  <button
                    onClick={() => {
                      onExport();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:text-emerald-600 font-medium transition-all"
                  >
                    <FileDown className="w-5 h-5" />
                    <span>Export CSV Data</span>
                  </button>
                )}
                <button
                  onClick={onLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 mt-2 text-red-500 hover:bg-red-50 rounded-xl transition-all font-bold"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
