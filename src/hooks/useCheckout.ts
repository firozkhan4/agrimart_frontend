import { useAuthStore } from "../store/useAuthStore";
import { useProductStore } from "../store/useProductStore";
import { useCartStore } from "../store/useCartStore";
import { useOrderStore } from "../store/useOrderStore";
import { useUIStore } from "../store/useUIStore";
import { handlePayRazorpay } from "../services/paymentService";
import type { Order } from "../types";

export const useCheckout = () => {
  const { user } = useAuthStore();
  const { clearCart } = useCartStore();
  const { addOrders } = useOrderStore();
  const { decrementStock } = useProductStore();
  const ui = useUIStore();

  const initiateOrder = (
    shippingDetails: any,
    items: any[],
    isDirect = false,
  ) => {
    const subtotal = items.reduce(
      (acc, item) => acc + item.price * (item.quantity || 1),
      0,
    );
    const shippingCost = 50;
    const codCharge = shippingDetails.paymentMethod === "cod" ? 50 : 0;
    const total = subtotal + shippingCost + codCharge;

    ui.setConfirmAmount(total);
    ui.setConfirmPaymentMethod(shippingDetails.paymentMethod);

    ui.setOnConfirmAction({
      action: async () => {
        ui.setIsConfirmOpen(false);

        const placeOrder = (paymentId?: string) => {
          const newOrders: Order[] = items.map((item) => ({
            // FIX: Use _id for the optimistic local update.
            // The backend will generate its own real MongoDB _id when saved.
            _id: `temp_ORD-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            customer: shippingDetails.name || user?.displayName || "Customer",
            customerEmail: shippingDetails.email || user?.email,
            customerPhone: shippingDetails.phone,
            shippingAddress: shippingDetails.address,
            city: shippingDetails.city,
            pincode: shippingDetails.pincode,
            date: new Date().toISOString().split("T")[0],
            total:
              item.price * (item.quantity || 1) +
              shippingCost / items.length +
              codCharge / items.length,
            status: "Pending",
            paymentStatus:
              shippingDetails.paymentMethod === "razorpay" ? "Paid" : "Pending",
            paymentMethod:
              shippingDetails.paymentMethod === "razorpay" ? "Razorpay" : "COD",
            // FIX: Use item._id to reference the product
            productId: item.productId || item._id,
          }));

          addOrders(newOrders);

          // FIX: Use item._id to decrement stock
          items.forEach((item) =>
            decrementStock(item.productId || item._id, item.quantity || 1),
          );

          if (!isDirect) clearCart();
          ui.setCurrentView("orders");
          ui.setStatusModal({
            isOpen: true,
            status: "success",
            message: `Order placed successfully! Total: ₹${total}`,
          });
        };

        if (shippingDetails.paymentMethod === "razorpay") {
          handlePayRazorpay(total, user, placeOrder, (msg) =>
            ui.setStatusModal({ isOpen: true, status: "error", message: msg }),
          );
        } else {
          placeOrder();
        }
      },
    });
    ui.setIsConfirmOpen(true);
  };

  return { initiateOrder };
};
