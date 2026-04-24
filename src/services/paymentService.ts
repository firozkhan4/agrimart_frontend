import type { User } from "../types";

export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const handlePayRazorpay = async (
  amount: number,
  user: User | null,
  onPaymentSuccess: (paymentId: string) => void,
  onError: (message: string) => void,
) => {
  try {
    const res = await loadRazorpayScript();
    if (!res) {
      onError("Razorpay SDK failed to load. Check your connection.");
      return;
    }

    // 1. Create Order on Backend
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/razorpay/create-order`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, userId: user?.id }),
      },
    );

    const order = await response.json();
    if (!response.ok) throw new Error(order.error || "Order creation failed");

    // 2. Configure Razorpay Options
    const options = {
      key: order.keyId, // Returned from backend
      amount: order.amount,
      currency: order.currency,
      name: "AgriMart",
      description: "Purchase payment",
      order_id: order.id,
      handler: async (paymentResponse: any) => {
        try {
          // 3. Verify Payment on Backend
          const verifyRes = await fetch(
            `${import.meta.env.VITE_API_URL}/api/razorpay/verify-payment`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(paymentResponse),
            },
          );

          const verifyData = await verifyRes.json();
          if (verifyData.status === "ok") {
            onPaymentSuccess(paymentResponse.razorpay_payment_id);
          } else {
            onError("Verification failed. Please contact support.");
          }
        } catch (err) {
          onError("Error during verification process.");
        }
      },
      prefill: {
        name: user?.displayName || "",
        email: user?.email || "",
      },
      theme: { color: "#2d5a27" },
      modal: {
        ondismiss: () => onError("Payment cancelled by user."),
      },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  } catch (error: any) {
    console.error("Payment Flow Error:", error);
    onError(error.message || "Payment initialization failed");
  }
};
