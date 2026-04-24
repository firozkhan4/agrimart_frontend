import React, { useState, useRef } from "react";
import type { Product } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Filter,
  Upload,
  X,
  Eye,
  Star,
} from "lucide-react";
import Papa from "papaparse";
import { formatCurrency } from "../constants";

import { useProductStore } from "../store/useProductStore";
import { useAuthStore } from "../store/useAuthStore";
import { useUIStore } from "../store/useUIStore";
import { useReviewStore } from "../store/useReviewStore";

export default function InventoryView() {
  const { user } = useAuthStore();
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    bulkUpload,
    addStock,
  } = useProductStore();
  const { setSelectedProduct } = useUIStore();
  const { getAverageRating } = useReviewStore();

  const isAdmin = user?.role === "admin";
  const [search, setSearch] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [customStock, setCustomStock] = useState<{
    id: string;
    amount: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const productImageInputRef = useRef<HTMLInputElement>(null);
  const editProductImageInputRef = useRef<HTMLInputElement>(null);

  // FIX: Updated initial state to match Backend Schema
  const [newProduct, setNewProduct] = useState<Omit<Product, "_id">>({
    name: "",
    category: "Grains",
    price: 0,
    unit: "kg",
    demandScore: 50, // Matches Schema
    stockLevel: 0,
    image:
      "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400",
  });

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct(newProduct);
    setIsAddModalOpen(false);
    setNewProduct({
      name: "",
      category: "Grains",
      price: 0,
      unit: "kg",
      demandScore: 50,
      stockLevel: 0,
      image:
        "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400",
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduct(editingProduct); // Make sure store uses product._id
      setEditingProduct(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        complete: (results) => {
          const parsedProducts = results.data
            .map((row: any) => ({
              name: row.Name || row.name,
              category: row.Category || row.category || "Grains",
              price: Number(row.Price || row.price || 0),
              unit: row.Unit || row.unit || "kg",
              demandScore: Number(row.DemandScore || row.demandScore || 50),
              stockLevel: Number(row.StockLevel || row.stockLevel || 0),
              image:
                row.Image ||
                row.image ||
                "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400",
            }))
            .filter((p: any) => p.name);
          bulkUpload(parsedProducts);
        },
      });
    }
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    isEdit: boolean,
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (isEdit && editingProduct) {
          setEditingProduct({ ...editingProduct, image: base64String });
        } else {
          setNewProduct({ ...newProduct, image: base64String });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* ... Header remains same ... */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Inventory Management
          </h1>
        </div>
        <div className="flex gap-3">
          {isAdmin && (
            <>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="..."
              >
                {" "}
                <Upload className="w-4 h-4" /> Upload CSV{" "}
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".csv"
                className="hidden"
              />
              <button onClick={() => setIsAddModalOpen(true)} className="...">
                {" "}
                <Plus className="w-4 h-4" /> Add Product{" "}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl card-shadow border border-slate-100 overflow-hidden">
        {/* Search Bar */}
        <div className="p-4 border-b border-slate-100 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search inventory..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Demand</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <AnimatePresence mode="popLayout">
                {filtered.map((product) => (
                  <motion.tr
                    key={product._id} // FIX: Use _id
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          className="w-10 h-10 rounded-lg object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">
                            {product.name}
                          </span>
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            <span className="text-[10px] font-bold text-slate-500">
                              {getAverageRating(product._id).average}{" "}
                              {/* FIX: _id */}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-slate-100 rounded-md text-xs font-medium text-slate-600">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {formatCurrency(product.price)}/{product.unit}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${product.stockLevel < 500 ? "bg-red-500" : "bg-emerald-500"}`}
                          />
                          <span className="text-slate-900 font-medium">
                            {product.stockLevel}
                          </span>
                        </div>
                        {isAdmin && (
                          <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-1">
                              {/* FIX: All Stock Actions use _id */}
                              <button
                                onClick={() => addStock(product._id, -50)}
                                className="..."
                              >
                                -50
                              </button>
                              <button
                                onClick={() => addStock(product._id, 50)}
                                className="..."
                              >
                                +50
                              </button>
                              <button
                                onClick={() => addStock(product._id, 100)}
                                className="..."
                              >
                                +100
                              </button>
                              <button
                                onClick={() =>
                                  setCustomStock(
                                    customStock?.id === product._id
                                      ? null
                                      : { id: product._id, amount: "" },
                                  )
                                }
                                className="..."
                              >
                                Custom
                              </button>
                            </div>

                            {customStock?.id === product._id && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: "auto" }}
                                className="overflow-hidden"
                              >
                                <div className="flex gap-1 mt-1">
                                  <input
                                    autoFocus
                                    type="number"
                                    className="..."
                                    value={customStock.amount}
                                    onChange={(e) =>
                                      setCustomStock({
                                        ...customStock,
                                        amount: e.target.value,
                                      })
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        const amt = parseInt(
                                          customStock.amount,
                                        );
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
                                    className="bg-primary text-white p-0.5 rounded"
                                  >
                                    {" "}
                                    <Plus className="w-3 h-3" />{" "}
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-orange-500 h-full"
                          style={{ width: `${product.demandScore}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="p-2 text-slate-400 hover:text-primary transition-colors"
                        >
                          {" "}
                          <Eye className="w-4 h-4" />{" "}
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => setEditingProduct(product)}
                              className="p-2 text-slate-400 hover:text-primary transition-colors"
                            >
                              {" "}
                              <Edit2 className="w-4 h-4" />{" "}
                            </button>
                            <button
                              onClick={() => deleteProduct(product._id)}
                              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                            >
                              {" "}
                              <Trash2 className="w-4 h-4" />{" "}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
      {/* Modals remain mostly the same, ensuring forms update correct fields */}
    </div>
  );
}
