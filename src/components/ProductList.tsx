import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Package,
  ShoppingCart,
  Search,
  Eye,
  Plus,
  CreditCard,
  Star,
  TrendingUp,
} from "lucide-react";
import { formatCurrency } from "../constants";

import { useProductStore } from "../store/useProductStore";
import { useAuthStore } from "../store/useAuthStore";
import { useCartStore } from "../store/useCartStore";
import { useUIStore } from "../store/useUIStore";
import { useReviewStore } from "../store/useReviewStore";
import { useProduct } from "../hooks/useProduct";

export default function ProductList() {
  const { user } = useAuthStore();
  const {
    products,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    addStock,
    orderMore,
  } = useProductStore();
  const { fetchProducts } = useProduct();
  const { addToCart } = useCartStore();
  const { setSelectedProduct, setIsDirectBuyOpen } = useUIStore();
  const { getAverageRating } = useReviewStore();

  // State management for admin custom stock updates
  const [customStock, setCustomStock] = useState<{
    id: string;
    amount: string;
  } | null>(null);

  const isAdmin = user?.role === "admin";

  // Filter logic remains the same, ensuring case-insensitivity
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "All Categories" ||
      product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <section className="mt-12">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Product Inventory
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option>All Categories</option>
            <option>Grains</option>
            <option>Vegetables</option>
            <option>Fruits</option>
            <option>Legumes</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-h-[400px]">
        <AnimatePresence mode="popLayout">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <motion.div
                key={product._id} // FIX: Use MongoDB _id
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl overflow-hidden card-shadow border border-slate-100 group"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold text-primary">
                    {product.category}
                  </div>
                  {/* FIX: Showing Demand Score from Schema */}
                  {product.demandScore > 80 && (
                    <div className="absolute top-4 right-4 bg-orange-500 text-white px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      High Demand
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-lg font-bold text-slate-900">
                      {product.name}
                    </h3>
                    <span className="text-primary font-bold">
                      {formatCurrency(product.price)}/{product.unit}
                    </span>
                  </div>

                  {/* Ratings Logic - Updated to use _id */}
                  <div className="flex items-center gap-1 mb-3">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => {
                        const { average } = getAverageRating(product._id);
                        return (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${s <= Math.round(average) ? "text-amber-400 fill-amber-400" : "text-slate-200"}`}
                          />
                        );
                      })}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">
                      ({getAverageRating(product._id).count})
                    </span>
                  </div>

                  {/* Stock Level Indicator */}
                  <div className="flex items-center gap-4 mt-4 mb-6">
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500">Stock Level</span>
                        <span className="font-medium text-slate-900">
                          {product.stockLevel} {product.unit}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.min((product.stockLevel / 2000) * 100, 100)}%`,
                          }}
                          className="bg-primary h-full rounded-full"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    {isAdmin ? (
                      <div className="flex-1 flex flex-col gap-2">
                        <div className="flex gap-1">
                          <button
                            onClick={() => addStock(product._id, -50)}
                            className="flex-1 bg-red-50 text-red-600 py-1.5 rounded-lg text-[10px] font-bold border border-red-100 hover:bg-red-100 transition-colors"
                          >
                            -50
                          </button>
                          <button
                            onClick={() => addStock(product._id, 50)}
                            className="flex-1 bg-emerald-50 text-emerald-600 py-1.5 rounded-lg text-[10px] font-bold border border-emerald-100 hover:bg-emerald-100 transition-colors"
                          >
                            +50
                          </button>
                          <button
                            onClick={() =>
                              setCustomStock({ id: product._id, amount: "" })
                            }
                            className="flex-1 bg-slate-50 text-slate-600 py-1.5 rounded-lg text-[10px] font-bold border border-slate-100 hover:bg-slate-100 transition-colors"
                          >
                            Custom
                          </button>
                        </div>

                        <AnimatePresence>
                          {customStock?.id === product._id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="flex gap-2 mb-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                                <input
                                  autoFocus
                                  type="number"
                                  placeholder="+/- Amount"
                                  className="flex-1 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                                  value={customStock.amount}
                                  onChange={(e) =>
                                    setCustomStock({
                                      ...customStock,
                                      amount: e.target.value,
                                    })
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      const amt = parseInt(customStock.amount);
                                      if (!isNaN(amt)) {
                                        addStock(product._id, amt);
                                        setCustomStock(null);
                                      }
                                    }
                                  }}
                                />
                                <button
                                  onClick={() => {
                                    const amt = parseInt(customStock.amount);
                                    if (!isNaN(amt)) {
                                      addStock(product._id, amt);
                                      setCustomStock(null);
                                    }
                                  }}
                                  className="bg-primary text-white p-1 rounded-lg"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <button
                          onClick={() => orderMore(product._id)}
                          className="w-full flex items-center justify-center gap-2 bg-primary text-white py-2 rounded-xl text-sm font-medium hover:bg-opacity-90 active:scale-95 transition-all"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          Quick Restock (+100)
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1 flex gap-2">
                        <button
                          onClick={() => addToCart(product)}
                          className="flex-1 flex items-center justify-center gap-2 bg-slate-100 text-slate-700 py-2 rounded-xl text-sm font-medium hover:bg-slate-200 active:scale-95 transition-all"
                          title="Add to Cart"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedProduct(product);
                            setIsDirectBuyOpen(true);
                          }}
                          className="flex-[2] flex items-center justify-center gap-2 bg-primary text-white py-2 rounded-xl text-sm font-medium hover:bg-opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20"
                        >
                          Buy Now
                          <CreditCard className="w-3.5 h-3.5 opacity-70" />
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5 text-slate-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-400">
              <Package className="w-12 h-12 mb-4 opacity-20" />
              <p>No products found matching your criteria</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
