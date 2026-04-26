import { motion } from "motion/react";
import SalesAnalysis from "../components/SalesAnalysis";
import ProductDemand from "../components/ProductDemand";
import ProductList from "../components/ProductList";
import { useDashboardStats } from "../hooks/useDashboardStats"; // Extract your useMemos here

export default function DashboardHome() {
  const { stats, isAdmin } = useDashboardStats();

  return (
    <>
      {isAdmin && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, i) => (
              <StatCard key={stat.label} stat={stat} index={i} />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-8 mb-12">
            <SalesAnalysis />
            <ProductDemand />
          </div>
        </>
      )}
      <ProductList />
    </>
  );
}

function StatCard({ stat, index }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${stat.bg}`}>
          <stat.icon className={`w-6 h-6 ${stat.color}`} />
        </div>
        <span className="text-xs font-bold px-2 py-1 rounded-full text-emerald-600 bg-emerald-50">
          {stat.change}
        </span>
      </div>
      <h3 className="text-slate-500 text-sm font-medium">{stat.label}</h3>
      <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
    </motion.div>
  );
}
