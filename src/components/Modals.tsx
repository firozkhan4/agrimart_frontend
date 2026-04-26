import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Download,
  Printer,
  ShoppingCart,
  Tag,
  Package,
  TrendingUp,
  FileText,
  ShoppingBag,
  CreditCard,
  MapPin,
  Phone,
  User as UserIcon,
  Clock,
  CheckCircle,
  XCircle,
  Box,
  Truck,
  Star,
  Send,
} from "lucide-react";
import type { Product, User, Order, Review } from "../types";
import { formatCurrency } from "../constants";
import { useReviewStore } from "../store/useReviewStore";
import { useOrderStore } from "../store/useOrderStore";

interface ProductDetailModalProps {
  product: Product | null;
  user: User | null;
  onClose: () => void;
  onGenerateInvoice: () => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  user,
  onClose,
  onGenerateInvoice,
  onAddToCart,
  onBuyNow,
}: ProductDetailModalProps) {
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<"details" | "reviews">(
    "details",
  );
  const { reviews, addReview, getAverageRating } = useReviewStore();
  const { orders } = useOrderStore();

  const hasDeliveredOrder = React.useMemo(() => {
    if (!user || !product) return false;
    return orders.some(
      (o) =>
        o.productId === product._id &&
        o.customerEmail === user.email &&
        o.status === "Delivered",
    );
  }, [orders, product, user]);

  if (!product) return null;

  const isAdmin = user?.role === "admin";
  const productReviews = reviews.filter((r) => r.productId === product._id);
  const { average, count } = getAverageRating(product._id);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !user) return;

    addReview({
      productId: product._id,
      userId: user.uid,
      userName: user.displayName || user.email.split("@")[0],
      rating,
      comment,
    });
    setComment("");
    setRating(5);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="relative bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl w-full max-w-5xl h-[95vh] sm:h-auto sm:max-h-[85vh] flex flex-col md:flex-row overflow-hidden"
        >
          {/* Close Button - Desktop */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-slate-400 hover:text-slate-900 transition-all z-50 hidden md:block"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Left Column: Image Gallery (Product Visuals) */}
          <div className="w-full md:w-[45%] h-[40vh] md:h-auto bg-slate-100 relative group overflow-hidden shrink-0">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent pointer-events-none" />

            {/* Close Button - Mobile */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2.5 bg-white/90 backdrop-blur rounded-full shadow-lg text-slate-900 md:hidden z-20 active:scale-90 transition-transform"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
              <span className="px-4 py-1.5 bg-white/90 backdrop-blur text-primary text-[10px] font-black rounded-full uppercase tracking-[0.1em] shadow-sm">
                {product.category}
              </span>
            </div>
          </div>

          {/* Right Column: Content & Reviews */}
          <div className="flex-1 flex flex-col min-h-0 bg-white">
            {/* Mobile Tabs */}
            <div className="flex md:hidden border-b border-slate-100 shrink-0">
              <button
                onClick={() => setActiveTab("details")}
                className={`flex-1 py-4 text-sm font-bold transition-all relative ${activeTab === "details" ? "text-primary" : "text-slate-400"}`}
              >
                Product Details
                {activeTab === "details" && (
                  <motion.div
                    layoutId="underline"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-primary"
                  />
                )}
              </button>
              <button
                onClick={() => setActiveTab("reviews")}
                className={`flex-1 py-4 text-sm font-bold transition-all relative ${activeTab === "reviews" ? "text-primary" : "text-slate-400"}`}
              >
                Reviews ({count})
                {activeTab === "reviews" && (
                  <motion.div
                    layoutId="underline"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-primary"
                  />
                )}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col md:flex-row">
              {/* Product Info - Visible on desktop always, on mobile based on tab */}
              <div
                className={`p-6 sm:p-8 md:w-full space-y-8 ${activeTab === "details" ? "block" : "hidden md:block"}`}
              >
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-2">
                    {product.name}
                  </h2>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center bg-amber-50 px-2 py-0.5 rounded-lg">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500 mr-1" />
                      <span className="text-sm font-bold text-amber-700">
                        {average}
                      </span>
                    </div>
                    <span className="text-sm text-slate-400 font-medium">
                      |
                    </span>
                    <button
                      onClick={() => setActiveTab("reviews")}
                      className="text-sm text-slate-500 hover:text-primary transition-colors hover:underline underline-offset-4"
                    >
                      {count} Community Reviews
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center justify-between group hover:bg-white hover:border-primary/20 transition-all duration-300">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-white rounded-2xl shadow-sm text-primary group-hover:scale-110 transition-transform">
                        <Tag className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                          Premium Price
                        </p>
                        <p className="text-2xl font-black text-slate-900">
                          {formatCurrency(product.price)}
                          <span className="text-slate-400 text-sm font-normal">
                            {" "}
                            / {product.unit}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-5 bg-white border border-slate-100 rounded-[2rem] hover:shadow-md transition-all">
                      <div className="flex items-center gap-2 mb-3">
                        <Package className="w-4 h-4 text-primary/60" />
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">
                          Warehouse
                        </span>
                      </div>
                      <p className="text-xl font-bold text-slate-900">
                        {product.stockLevel}{" "}
                        <span className="text-sm text-slate-400 font-medium">
                          {product.unit}
                        </span>
                      </p>
                    </div>
                    <div className="p-5 bg-white border border-slate-100 rounded-[2rem] hover:shadow-md transition-all">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="w-4 h-4 text-emerald-500/60" />
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">
                          Interest
                        </span>
                      </div>
                      <p className="text-xl font-bold text-slate-900">
                        {product.demandScore}%{" "}
                        <span className="text-sm text-slate-400 font-medium">
                          Demand
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar: Reviews Section - Visible on desktop, mobile based on tab */}
              <div
                className={`md:w-[400px] shrink-0 border-l border-slate-50 bg-slate-50/50 p-6 flex flex-col min-h-[40vh] md:min-h-0 ${activeTab === "reviews" ? "block" : "hidden md:block"}`}
              >
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <span className="w-2 h-2 bg-primary rounded-full" />
                  Community Feedback
                </h3>

                <div className="flex-1 space-y-4 mb-6 custom-scrollbar pr-1">
                  {productReviews.length === 0 ? (
                    <div className="text-center py-12 px-6 bg-white rounded-[2rem] border border-dashed border-slate-200">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Star className="w-8 h-8 text-slate-200" />
                      </div>
                      <p className="text-slate-400 text-sm font-medium">
                        No one has shared their thoughts yet.
                      </p>
                      <p className="text-xs text-slate-300 mt-2">
                        Become a pioneer collaborator!
                      </p>
                    </div>
                  ) : (
                    productReviews.map((review) => (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={review.id}
                        className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 group hover:shadow-md transition-all"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 text-sm">
                              {review.userName}
                            </span>
                            <div className="flex gap-0.5 mt-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${i < review.rating ? "text-amber-400 fill-amber-400" : "text-slate-100"}`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-[10px] text-slate-300 font-bold bg-slate-50 px-2 py-0.5 rounded-full">
                            {review.date}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed italic">
                          "{review.comment}"
                        </p>
                      </motion.div>
                    ))
                  )}
                </div>

                {/* Review Form */}
                {!isAdmin &&
                  user &&
                  (hasDeliveredOrder ? (
                    <form
                      onSubmit={handleSubmitReview}
                      className="bg-white p-5 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 shrink-0"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">
                          Share Feedback
                        </h4>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setRating(s)}
                              className="transition-all active:scale-75"
                            >
                              <Star
                                className={`w-4 h-4 ${s <= rating ? "text-amber-400 fill-amber-400" : "text-slate-100 hover:text-amber-200"}`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="relative">
                        <textarea
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Tell us how it was..."
                          className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all resize-none pr-12 min-h-[80px]"
                        />
                        <button
                          type="submit"
                          disabled={!comment.trim()}
                          className="absolute right-2 bottom-2 p-2.5 bg-primary text-white rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/50 active:scale-95 transition-all disabled:opacity-30"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="bg-white p-5 rounded-3xl border border-dashed border-amber-200 shrink-0">
                      <div className="flex gap-3 items-center">
                        <div className="p-2 bg-amber-50 rounded-full text-amber-500 shadow-inner">
                          <Clock className="w-4 h-4" />
                        </div>
                        <p className="text-[10px] text-amber-700/80 font-bold leading-tight">
                          Review access unlocks after{" "}
                          <span className="text-amber-900 uppercase tracking-tighter">
                            Delivery
                          </span>
                          .
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Bottom Sticky Actions */}
            <div
              className={`p-6 bg-white border-t border-slate-100 shrink-0 ${activeTab === "reviews" ? "hidden md:block" : "block"}`}
            >
              {isAdmin ? (
                <button
                  onClick={onGenerateInvoice}
                  className="w-full h-14 flex items-center justify-center gap-3 bg-primary text-white rounded-[1.25rem] font-black text-lg hover:bg-opacity-95 transition-all shadow-xl shadow-primary/30 active:scale-[0.98]"
                >
                  <FileText className="w-6 h-6" />
                  AUTHENTICATE & EXPORT INVOICE
                </button>
              ) : (
                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      onAddToCart(product);
                      onClose();
                    }}
                    className="flex-1 h-14 flex items-center justify-center gap-2 bg-slate-50 text-slate-600 rounded-[1.25rem] font-bold hover:bg-slate-100 transition-all border border-slate-200"
                  >
                    <ShoppingCart className="w-5 h-5" />+ Cart
                  </button>
                  <button
                    onClick={() => onBuyNow(product)}
                    className="flex-[2] h-14 flex items-center justify-center gap-2 bg-primary text-white rounded-[1.25rem] font-black text-lg hover:bg-opacity-95 transition-all shadow-xl shadow-primary/30 active:scale-[0.98]"
                  >
                    DIRECT ACQUISITION
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

interface InvoiceModalProps {
  product: Product | null;
  onClose: () => void;
}

export function InvoiceModal({ product, onClose }: InvoiceModalProps) {
  if (!product) return null;

  const invoiceNumber = `INV-${Math.floor(100000 + Math.random() * 900000)}`;
  const date = new Date().toLocaleDateString();
  const tax = product.price * 0.18;
  const total = product.price + tax;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 40 }}
          className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
        >
          <div className="p-8 md:p-12">
            <div className="flex justify-between items-start mb-12">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                    <TrendingUp className="text-white w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black text-slate-900 tracking-tighter">
                    AgriMart
                  </span>
                </div>
                <h2 className="text-4xl font-black text-slate-900">INVOICE</h2>
              </div>
              <div className="text-right">
                <p className="text-slate-500 font-medium">Invoice Number</p>
                <p className="text-lg font-bold text-slate-900">
                  {invoiceNumber}
                </p>
                <p className="text-slate-500 font-medium mt-2">Date</p>
                <p className="text-lg font-bold text-slate-900">{date}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-12 mb-12">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                  From
                </p>
                <p className="font-bold text-slate-900">AgriMart Solutions</p>
                <p className="text-slate-500">123 Agriculture Hub</p>
                <p className="text-slate-500">New Delhi, India</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                  Bill To
                </p>
                <p className="font-bold text-slate-900">Valued Customer</p>
                <p className="text-slate-500">Client Address Line 1</p>
                <p className="text-slate-500">City, Country</p>
              </div>
            </div>

            <table className="w-full mb-12">
              <thead>
                <tr className="border-b-2 border-slate-100">
                  <th className="text-left py-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
                    Description
                  </th>
                  <th className="text-center py-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
                    Qty
                  </th>
                  <th className="text-right py-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
                    Unit Price
                  </th>
                  <th className="text-right py-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-50">
                  <td className="py-6">
                    <p className="font-bold text-slate-900">{product.name}</p>
                    <p className="text-sm text-slate-500">
                      {product.category} - Premium Quality
                    </p>
                  </td>
                  <td className="text-center py-6 font-medium text-slate-900">
                    1 {product.unit}
                  </td>
                  <td className="text-right py-6 font-medium text-slate-900">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="text-right py-6 font-bold text-slate-900">
                    {formatCurrency(product.price)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-64 space-y-3">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(product.price)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Tax (18% GST)</span>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(tax)}
                  </span>
                </div>
                <div className="pt-3 border-t-2 border-slate-100 flex justify-between items-center">
                  <span className="text-lg font-bold text-slate-900">
                    Total
                  </span>
                  <span className="text-2xl font-black text-primary">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-12 pt-12 border-t border-slate-100 flex flex-col md:flex-row justify-end items-center gap-6">
              <p className="text-slate-400 text-sm mr-auto">
                Thank you for your business!
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button
                  onClick={onClose}
                  className="flex items-center gap-2 px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-opacity-90 transition-all shadow-lg shadow-primary/20"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

interface PaymentConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  amount: number;
  paymentMethod?: "razorpay" | "cod";
}

export function PaymentConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  amount,
  paymentMethod = "razorpay",
}: PaymentConfirmationModalProps) {
  const isOnline = paymentMethod === "razorpay";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center"
          >
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${isOnline ? "bg-razorpay/10" : "bg-primary/10"}`}
            >
              {isOnline ? (
                <CreditCard className="w-10 h-10 text-razorpay" />
              ) : (
                <ShoppingBag className="w-10 h-10 text-primary" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {isOnline ? "Pay Securely" : "Confirm Order"}
            </h2>
            <p className="text-slate-500 mb-8">
              {isOnline ? (
                <>
                  You are about to make a payment of{" "}
                  <span className="font-bold text-slate-900">
                    {formatCurrency(amount)}
                  </span>{" "}
                  via{" "}
                  <span className="text-razorpay font-bold">
                    Razorpay Secure Checkout
                  </span>
                  . Would you like to proceed?
                </>
              ) : (
                <>
                  You are about to place an order for{" "}
                  <span className="font-bold text-slate-900">
                    {formatCurrency(amount)}
                  </span>{" "}
                  using{" "}
                  <span className="text-primary font-bold">
                    Cash on Delivery
                  </span>
                  . A ₹50 COD charge is included.
                </>
              )}
            </p>
            <div className="flex gap-4">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className={`flex-[2] px-6 py-4 text-white rounded-2xl font-bold hover:bg-opacity-90 transition-all shadow-lg ${isOnline ? "bg-razorpay shadow-razorpay/20" : "bg-primary shadow-primary/20"}`}
              >
                {isOnline
                  ? "Confirm & Pay with Razorpay"
                  : "Confirm & Place Order"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface PaymentStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: "success" | "error";
  message: string;
}

export function PaymentStatusModal({
  isOpen,
  onClose,
  status,
  message,
}: PaymentStatusModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center"
          >
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
                status === "success" ? "bg-emerald-100" : "bg-red-100"
              }`}
            >
              {status === "success" ? (
                <TrendingUp className="w-10 h-10 text-emerald-600" />
              ) : (
                <X className="w-10 h-10 text-red-600" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {status === "success" ? "Order Successful" : "Order Failed"}
            </h2>
            <p className="text-slate-500 mb-4">{message}</p>
            <div className="flex items-center justify-center gap-2 mb-8 text-slate-400 text-xs">
              <CreditCard className="w-3 h-3" />
              Secure Transaction Processing
            </div>
            <button
              onClick={onClose}
              className={`w-full px-6 py-4 rounded-2xl font-bold text-white transition-all shadow-lg ${
                status === "success"
                  ? "bg-emerald-600 shadow-emerald-200 hover:bg-emerald-700"
                  : "bg-red-600 shadow-red-200 hover:bg-red-700"
              }`}
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface DirectBuyModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (shippingDetails: any) => void;
}

export function DirectBuyModal({
  product,
  isOpen,
  onClose,
  onConfirm,
}: DirectBuyModalProps) {
  const [shipping, setShipping] = React.useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    paymentMethod: "razorpay" as "razorpay" | "cod",
  });

  if (!product) return null;

  const subtotal = product.price;
  const shippingCost = 50;
  const codCharge = shipping.paymentMethod === "cod" ? 50 : 0;
  const total = subtotal + shippingCost + codCharge;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
          >
            <div className="w-full md:w-1/3 bg-slate-50 p-6 md:p-8 border-b md:border-b-0 md:border-r border-slate-100 overflow-y-auto shrink-0 md:shrink-1">
              <h3 className="text-lg font-bold text-slate-900 mb-6">
                Order Summary
              </h3>
              <div className="flex items-center gap-4 mb-6">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-16 h-16 rounded-xl object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <p className="font-bold text-slate-900 text-sm">
                    {product.name}
                  </p>
                  <p className="text-slate-500 text-xs">
                    {formatCurrency(product.price)}
                  </p>
                </div>
              </div>
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Shipping</span>
                  <span>{formatCurrency(shippingCost)}</span>
                </div>
                {shipping.paymentMethod === "cod" && (
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>COD Charge</span>
                    <span>{formatCurrency(codCharge)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold text-primary pt-3 border-t border-slate-200">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </div>

            <div className="w-full md:w-2/3 p-6 md:p-8 overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                  Shipping Details
                </h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-primary" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={shipping.name}
                      onChange={(e) =>
                        setShipping({ ...shipping, name: e.target.value })
                      }
                      placeholder="John Doe"
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary" />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={shipping.phone}
                      onChange={(e) =>
                        setShipping({ ...shipping, phone: e.target.value })
                      }
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    Delivery Address
                  </label>
                  <textarea
                    value={shipping.address}
                    onChange={(e) =>
                      setShipping({ ...shipping, address: e.target.value })
                    }
                    placeholder="House No, Street, Landmark..."
                    rows={2}
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">
                      City
                    </label>
                    <input
                      type="text"
                      value={shipping.city}
                      onChange={(e) =>
                        setShipping({ ...shipping, city: e.target.value })
                      }
                      placeholder="New Delhi"
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">
                      Pincode
                    </label>
                    <input
                      type="text"
                      value={shipping.pincode}
                      onChange={(e) =>
                        setShipping({ ...shipping, pincode: e.target.value })
                      }
                      placeholder="110001"
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-bold text-slate-700 block">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      onClick={() =>
                        setShipping({ ...shipping, paymentMethod: "razorpay" })
                      }
                      className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left ${
                        shipping.paymentMethod === "razorpay"
                          ? "border-razorpay bg-razorpay/5 text-razorpay"
                          : "border-slate-100 bg-white text-slate-600 hover:border-slate-200"
                      }`}
                    >
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm border border-slate-50 shrink-0">
                        <CreditCard className="w-6 h-6 text-razorpay" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-sm">Instant Pay</p>
                        <p className="text-[10px] sm:text-xs opacity-70">
                          Secured by Razorpay
                        </p>
                      </div>
                    </button>
                    <button
                      onClick={() =>
                        setShipping({ ...shipping, paymentMethod: "cod" })
                      }
                      className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left ${
                        shipping.paymentMethod === "cod"
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-slate-100 bg-white text-slate-600 hover:border-slate-200"
                      }`}
                    >
                      <ShoppingBag className="w-5 h-5 shrink-0" />
                      <div>
                        <p className="font-bold text-sm">Cash on Delivery</p>
                        <p className="text-[10px] sm:text-xs opacity-70">
                          + ₹50 Charge
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => onConfirm(shipping)}
                  disabled={
                    !shipping.name || !shipping.phone || !shipping.address
                  }
                  className={`w-full py-4 rounded-2xl font-bold hover:bg-opacity-90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-white ${
                    shipping.paymentMethod === "razorpay"
                      ? "bg-razorpay shadow-razorpay/20"
                      : "bg-primary shadow-primary/20"
                  }`}
                >
                  Confirm &{" "}
                  {shipping.paymentMethod === "razorpay"
                    ? "Pay"
                    : "Place Order"}
                </button>

                {shipping.paymentMethod === "razorpay" && (
                  <div className="flex items-center justify-center gap-2 mt-4 grayscale opacity-60">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                      Payments Secured by
                    </span>
                    <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 tracking-tighter">
                        Razorpay
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface OrderDetailsModalProps {
  order: Order | null;
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function OrderDetailsModal({
  order,
  product,
  isOpen,
  onClose,
}: OrderDetailsModalProps) {
  if (!order) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Order Summary
                </h2>
                <p className="text-xs text-slate-500 font-mono mt-1">
                  ID: {order._id}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white rounded-full transition-colors shadow-sm"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
              {/* Product Info */}
              {product && (
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <p className="font-bold text-slate-900">{product.name}</p>
                    <p className="text-sm text-slate-500">
                      {formatCurrency(product.price)} / {product.unit}
                    </p>
                  </div>
                </div>
              )}

              {/* Order Details */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Order Date
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {order.date}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Total Amount
                  </p>
                  <p className="text-sm font-bold text-primary">
                    {formatCurrency(order.total)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Payment Status
                  </p>
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      order.paymentStatus === "Paid"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Payment Method
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {order.paymentMethod || "N/A"}
                  </p>
                </div>
              </div>

              {/* Shipping Info */}
              <div className="pt-6 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                  Shipping Details
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <UserIcon className="w-4 h-4 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {order.customer}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.customerEmail}
                      </p>
                      {order.customerPhone && (
                        <p className="text-xs text-slate-500">
                          {order.customerPhone}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-slate-900">
                        {order.shippingAddress || "N/A"}
                      </p>
                      <p className="text-sm text-slate-900">
                        {order.city}
                        {order.pincode ? `, ${order.pincode}` : ""}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <button
                onClick={onClose}
                className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-opacity-90 transition-all shadow-lg shadow-primary/20"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface TrackOrderModalProps {
  order: Order | null;
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TrackOrderModal({
  order,
  product,
  isOpen,
  onClose,
}: TrackOrderModalProps) {
  if (!order) return null;

  const steps = [
    {
      status: "Pending",
      label: "Order Placed",
      icon: ShoppingBag,
      desc: "We have received your order",
    },
    {
      status: "Processing",
      label: "Processing",
      icon: Box,
      desc: "Your order is being processed",
    },
    {
      status: "Packing",
      label: "Packing",
      icon: Package,
      desc: "Items are being packed for shipping",
    },
    {
      status: "Shipped",
      label: "Shipped",
      icon: Truck,
      desc: "Your order is on its way",
    },
    {
      status: "Out for Delivery",
      label: "Out for Delivery",
      icon: MapPin,
      desc: "Order is arriving today",
    },
    {
      status: "Delivered",
      label: "Delivered",
      icon: CheckCircle,
      desc: "Order has been delivered",
    },
  ];

  const currentStepIndex = steps.findIndex((s) => s.status === order.status);
  const isCancelled = order.status === "Cancelled";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Track Order
                </h2>
                <p className="text-xs text-slate-500 font-mono mt-1">
                  ID: {order._id}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white rounded-full transition-colors shadow-sm"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-8">
              {product && (
                <div className="flex items-center gap-4 mb-8 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <p className="font-bold text-slate-900">{product.name}</p>
                    <p className="text-sm text-slate-500">
                      {formatCurrency(order.total)} • {order.date}
                    </p>
                  </div>
                </div>
              )}

              {isCancelled ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <XCircle className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Order Cancelled
                  </h3>
                  <p className="text-slate-500 mt-2">
                    This order has been cancelled and will not be processed
                    further.
                  </p>
                </div>
              ) : (
                <div className="relative space-y-8">
                  {/* Progress Line */}
                  <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-slate-100" />
                  <div
                    className="absolute left-[19px] top-2 w-0.5 bg-primary transition-all duration-1000"
                    style={{
                      height: `${(currentStepIndex / (steps.length - 1)) * 100}%`,
                    }}
                  />

                  {steps.map((step, index) => {
                    const Icon = step.icon;
                    const isCompleted = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;

                    return (
                      <div
                        key={step.status}
                        className="flex gap-6 relative z-10"
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                            isCompleted
                              ? "bg-primary text-white shadow-lg shadow-primary/20"
                              : "bg-white text-slate-300 border-2 border-slate-100"
                          } ${isCurrent ? "ring-4 ring-primary/10" : ""}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4
                            className={`font-bold text-sm ${isCompleted ? "text-slate-900" : "text-slate-400"}`}
                          >
                            {step.label}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <button
                onClick={onClose}
                className="w-full bg-white text-slate-900 py-3 rounded-xl font-bold border border-slate-200 hover:bg-slate-50 transition-all"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
