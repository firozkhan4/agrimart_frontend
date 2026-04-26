import type { SalesData, CategoryDemand, Order } from "../types";

export const salesHistory: SalesData[] = [
  { month: "Jan", sales: 4000, revenue: 24000 },
  { month: "Feb", sales: 3000, revenue: 18000 },
  { month: "Mar", sales: 5000, revenue: 30000 },
  { month: "Apr", sales: 4500, revenue: 27000 },
  { month: "May", sales: 6000, revenue: 36000 },
  { month: "Jun", sales: 5500, revenue: 33000 },
];

export const categoryDemand: CategoryDemand[] = [
  { name: "Grains", value: 40 },
  { name: "Vegetables", value: 25 },
  { name: "Fruits", value: 20 },
  { name: "Legumes", value: 15 },
];

export const orders: Order[] = [
  {
    customer: "Green Valley Farms",
    date: "2026-04-01",
    total: 1200,
    status: "Delivered",
    paymentStatus: "Paid",
    productId: "1",
  },
  {
    customer: "Fresh Mart",
    date: "2026-04-03",
    total: 850,
    status: "Packing",
    paymentStatus: "Paid",
    productId: "2",
  },
  {
    customer: "Organic Co.",
    date: "2026-04-04",
    total: 2100,
    status: "Shipped",
    paymentStatus: "Paid",
    productId: "5",
  },
  {
    customer: "City Grocers",
    date: "2026-04-05",
    total: 450,
    status: "Out for Delivery",
    paymentStatus: "Paid",
    productId: "3",
  },
  {
    customer: "Village Market",
    date: "2026-04-06",
    total: 320,
    status: "Pending",
    paymentStatus: "Paid",
    productId: "4",
  },
];
