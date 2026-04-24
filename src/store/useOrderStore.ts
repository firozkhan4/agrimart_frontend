import { create } from "zustand";
import type { Order } from "../types";
import {
  sendOrderStatusUpdate,
  sendPaymentReceivedNotification,
} from "../services/notificationService";

const baseUrl = import.meta.env.VITE_API_URL + "/api/orders";

interface OrderState {
  orders: Order[];
  lastAction: {
    orderId: string;
    prevStatus: Order["status"];
    prevPaymentStatus: Order["paymentStatus"];
  } | null;
  addOrders: (newOrders: Order[]) => void;
  updateOrderStatus: (
    orderId: string,
    status: Order["status"],
    preventUndo?: boolean,
  ) => Promise<void>; // Changed to Promise
  undoLastStatusChange: () => Promise<void>; // Changed to Promise
  fetchOrders: (email?: string) => Promise<void>;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  lastAction: null,

  fetchOrders: async (email?: string) => {
    try {
      const url = email
        ? baseUrl + `?email=${encodeURIComponent(email)}`
        : baseUrl;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        set({ orders: data });
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    }
  },

  addOrders: async (newOrders) => {
    set((state) => ({ orders: [...newOrders, ...state.orders] }));

    newOrders.forEach(async (order) => {
      try {
        await fetch(baseUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(order),
        });
      } catch (error) {
        console.error("Failed to create order on backend:", error);
      }
    });
  },

  updateOrderStatus: async (orderId, status, preventUndo = false) => {
    const state = get();
    const orderToUpdate = state.orders.find((o) => o._id === orderId);
    if (!orderToUpdate) return;

    // Track state for undo before modifying
    const lastAction =
      status === "Delivered" || status === "Cancelled" || preventUndo
        ? null
        : {
            orderId,
            prevStatus: orderToUpdate.status,
            prevPaymentStatus: orderToUpdate.paymentStatus,
          };

    // Calculate new values
    let newPaymentStatus = orderToUpdate.paymentStatus;
    if (status === "Delivered" && orderToUpdate.paymentMethod === "COD") {
      newPaymentStatus = "Paid";
    }

    try {
      // FIX: Sync status change with MongoDB
      const response = await fetch(`${baseUrl}/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, paymentStatus: newPaymentStatus }),
      });

      if (!response.ok) throw new Error("Failed to sync status update");

      set((state) => ({
        orders: state.orders.map((o) =>
          o._id === orderId
            ? { ...o, status, paymentStatus: newPaymentStatus }
            : o,
        ),
        lastAction,
      }));

      // Trigger notifications
      sendOrderStatusUpdate(orderId, status, orderToUpdate.customer);
      if (status === "Delivered" && orderToUpdate.paymentMethod === "COD") {
        sendPaymentReceivedNotification(
          orderId,
          orderToUpdate.total,
          orderToUpdate.customer,
        );
      }
    } catch (error) {
      console.error("Status update sync failed:", error);
    }
  },

  undoLastStatusChange: async () => {
    const state = get();
    if (!state.lastAction) return;

    const { orderId, prevStatus, prevPaymentStatus } = state.lastAction;

    try {
      // FIX: Sync undo with MongoDB
      const response = await fetch(`${baseUrl}/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: prevStatus,
          paymentStatus: prevPaymentStatus,
        }),
      });

      if (!response.ok) throw new Error("Failed to sync undo");

      set((state) => ({
        orders: state.orders.map((o) =>
          o._id === orderId
            ? { ...o, status: prevStatus, paymentStatus: prevPaymentStatus }
            : o,
        ),
        lastAction: null,
      }));
    } catch (error) {
      console.error("Undo sync failed:", error);
    }
  },
}));
