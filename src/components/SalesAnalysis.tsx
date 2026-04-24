import { useState, useMemo } from "react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  Line,
} from "recharts";
import { salesHistory as initialSalesHistory } from "../data/mockData";
import { useOrderStore } from "../store/useOrderStore";
import { motion, AnimatePresence } from "motion/react"; // Added AnimatePresence
import { formatCurrency } from "../constants";
import { TrendingUp, BarChart3 } from "lucide-react";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function SalesAnalysis() {
  const [view, setView] = useState("composed");
  const { orders } = useOrderStore();

  const salesData = useMemo(() => {
    const now = new Date();

    // 1. Generate skeleton for the last 6 months
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return {
        month: MONTHS[d.getMonth()],
        monthIdx: d.getMonth(),
        year: d.getFullYear(),
        revenue: 0,
        sales: 0,
      };
    });

    // 2. Optimized O(n) data aggregation
    orders.forEach((order) => {
      // Use case-insensitive check and ensure order.date is a Date object
      if (order.status?.toLowerCase() === "cancelled") return;

      const orderDate = new Date(order.date);
      const entry = last6Months.find(
        (m) =>
          m.monthIdx === orderDate.getMonth() &&
          m.year === orderDate.getFullYear(),
      );

      if (entry) {
        entry.revenue += Number(order.total) || 0;
        entry.sales += 1;
      }
    });

    // 3. Final Mapping with data fallback
    return last6Months.map((item) => {
      const isCurrentMonth =
        item.monthIdx === now.getMonth() && item.year === now.getFullYear();
      const mock = initialSalesHistory.find((h) => h.month === item.month);

      // Convert to 'k' format for the chart if necessary, or keep raw for Tooltip
      const revenueK = item.revenue / 1000;

      return {
        ...item,
        revenue:
          isCurrentMonth || item.revenue > 0 ? revenueK : mock?.revenue || 0,
        sales: isCurrentMonth || item.sales > 0 ? item.sales : mock?.sales || 0,
      };
    });
  }, [orders]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white p-8 rounded-[2rem] card-shadow border border-slate-100"
    >
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-50 rounded-lg">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Revenue Dynamics
            </h2>
            <p className="text-sm text-slate-500">Revenue vs Order Volume</p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          {[
            { id: "composed", label: "Mixed", Icon: BarChart3 },
            { id: "area", label: "Area", Icon: TrendingUp },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                view === id
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Container */}
      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AnimatePresence mode="wait">
            {view === "composed" ? (
              <ComposedChart data={salesData} key="composed">
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b" }}
                  dy={10}
                />
                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}k`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#e67e22" }}
                />
                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{
                    borderRadius: "16px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="revenue"
                  fill="#2d5a27"
                  radius={[6, 6, 0, 0]}
                  barSize={35}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="sales"
                  stroke="#e67e22"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#e67e22",
                    strokeWidth: 2,
                    stroke: "#fff",
                  }}
                />
              </ComposedChart>
            ) : (
              <AreaChart data={salesData} key="area">
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2d5a27" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2d5a27" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}k`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2d5a27"
                  strokeWidth={4}
                  fill="url(#colorRev)"
                />
              </AreaChart>
            )}
          </AnimatePresence>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
