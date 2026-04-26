import { useEffect } from "react";
import { useOrderStore } from "../store/useOrderStore";
import { useProductStore } from "../store/useProductStore";
import { useAuthStore } from "../store/useAuthStore";
import { useUIStore } from "../store/useUIStore";
import type { Order } from "../types";

export function useLiveSimulation() {
  const { user } = useAuthStore();
  const { orders, addOrders, updateOrderStatus } = useOrderStore();
  const { products } = useProductStore();
  const { addNotification } = useUIStore();

  useEffect(() => {
    // Only simulate if user is an admin (watching dashboard) or it's a demo mode
    if (!user || user.role !== "admin") return;

    // 1. Simulate New Incoming Orders
    const incomingOrderInterval = setInterval(() => {
      if (Math.random() > 0.8) {
        const randomProduct =
          products[Math.floor(Math.random() * products.length)];
        const newOrder: Order = {
          customer: [
            "Rahul Kumar",
            "Amit Singh",
            "Priya Sharma",
            "Sneha Patil",
            "Suresh Patel",
          ][Math.floor(Math.random() * 5)],
          customerEmail: `customer${Math.floor(Math.random() * 100)}@example.com`,
          date: new Date().toISOString().split("T")[0],
          total: randomProduct.price * (Math.floor(Math.random() * 3) + 1),
          status: "Pending",
          paymentStatus: "Pending",
          paymentMethod: "COD",
          productId: randomProduct._id,
        };

        addOrders([newOrder]);
        addNotification(`New inbound order: ${newOrder._id}`, "success");
      }
    }, 60000);

    return () => {
      clearInterval(incomingOrderInterval);
    };
  }, [user, orders, products, addOrders, updateOrderStatus]);
}
