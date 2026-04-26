import { create } from "zustand";
import type { Product } from "../types";
import { sendLowStockAlert } from "../services/notificationService";

interface ProductState {
  products: Product[];
  setProducts: (products: Product[]) => void;
  clearProducts: () => void;
  searchQuery: string;
  selectedCategory: string;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  addProduct: (product: Omit<Product, "_id">) => void;
  updateProduct: (updatedProduct: Product) => void;
  deleteProduct: (id: string) => void;
  bulkUpload: (newProducts: Omit<Product, "_id">[]) => void;
  addStock: (id: string, amount: number) => void;
  orderMore: (id: string) => void;
  decrementStock: (id: string, quantity: number) => void;
}

export const useProductStore = create<ProductState>((set) => ({
  products: [],
  setProducts: (products) => set({ products }),
  clearProducts: () => set({ products: [] }),
  searchQuery: "",
  selectedCategory: "All Categories",
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  addProduct: (product) => {
    const id = Math.random().toString(36).substr(2, 9);
    set((state) => ({
      products: [...state.products, { ...product, _id: id }],
    }));
  },
  updateProduct: (updatedProduct) => {
    set((state) => ({
      products: state.products.map((p) =>
        p._id === updatedProduct._id ? updatedProduct : p,
      ),
    }));
    if (updatedProduct.stockLevel < 100) {
      sendLowStockAlert(updatedProduct.name, updatedProduct.stockLevel);
    }
  },
  deleteProduct: (id) => {
    set((state) => ({ products: state.products.filter((p) => p._id !== id) }));
  },
  bulkUpload: (newProducts) => {
    const productsWithIds = newProducts.map((p) => ({
      ...p,
      _id: Math.random().toString(36).substr(2, 9),
    }));
    set((state) => ({ products: [...state.products, ...productsWithIds] }));
  },
  addStock: (id, amount) => {
    set((state) => ({
      products: state.products.map((p) =>
        p._id === id ? { ...p, stockLevel: p.stockLevel + amount } : p,
      ),
    }));
  },
  orderMore: (id) => {
    // Legacy support for fixed +100
    set((state) => ({
      products: state.products.map((p) =>
        p._id === id ? { ...p, stockLevel: p.stockLevel + 100 } : p,
      ),
    }));
  },
  decrementStock: (id, quantity) => {
    set((state) => ({
      products: state.products.map((p) => {
        if (p._id === id) {
          const newStock = p.stockLevel - quantity;
          if (newStock < 100) {
            sendLowStockAlert(p.name, newStock);
          }
          return { ...p, stockLevel: newStock };
        }
        return p;
      }),
    }));
  },
}));
