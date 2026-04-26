import { motion, AnimatePresence } from "motion/react";
import { useAuthStore } from "./store/useAuthStore";
import { useUIStore } from "./store/useUIStore";
import { useCartStore } from "./store/useCartStore";
import { useCheckout } from "./hooks/useCheckout";

// Components
import DashboardHeader from "./components/DashboardHeader";
import ModalManager from "./components/ModalManager";
import NotificationsFeed from "./components/NotificationsFeed";
import Footer from "./components/Footer";
import Login from "./components/Login";

// Views
import InventoryView from "./components/InventoryView";
import AnalyticsView from "./components/AnalyticsView";
import OrdersView from "./components/OrdersView";
import CartView from "./components/CartView";
import DashboardHome from "./views/DashboardHome";
import type { Product } from "./types";

export default function App() {
  const { user, logout } = useAuthStore();
  const { currentView, setCurrentView } = useUIStore();
  const { cart } = useCartStore();
  const { initiateOrder } = useCheckout();

  if (!user)
    return <Login onLogin={(u) => useAuthStore.getState().setUser(u)} />;

  const renderView = () => {
    switch (currentView) {
      case "inventory":
        return <InventoryView />;
      case "analytics":
        return <AnalyticsView />;
      case "orders":
        return <OrdersView />;
      case "cart":
        return (
          <CartView onCheckout={(details) => initiateOrder(details, cart)} />
        );
      default:
        return <DashboardHome />;
    }
  };

  const handleExportReport = () => {
    const headers = [
      "ID",
      "Name",
      "Category",
      "Price",
      "Stock",
      "Demand Score",
    ];
    const csvRows = [].map((p: Product) =>
      [p._id, p.name, p.category, p.price, p.stockLevel, p.demandScore].join(
        ",",
      ),
    );
    const csvContent = [headers.join(","), ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("hidden", "");
    a.setAttribute("href", url);
    a.setAttribute(
      "download",
      `agri_report_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <DashboardHeader
        currentView={currentView}
        onViewChange={setCurrentView}
        user={user}
        onExport={handleExportReport}
        onLogout={logout}
        cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      <ModalManager />
      <NotificationsFeed />
      <Footer />
    </div>
  );
}
