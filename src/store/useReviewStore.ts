import { create } from "zustand";
import type { Review } from "../types";

interface ReviewState {
  reviews: Review[];
  addReview: (review: Omit<Review, "id" | "date">) => void;
  getReviewsByProductId: (productId: string) => Review[];
  getAverageRating: (productId: string) => { average: number; count: number };
}

// Initial mock reviews
const initialReviews: Review[] = [
  {
    id: "rev-1",
    productId: "1",
    userId: "user-1",
    userName: "Rajesh Kumar",
    rating: 5,
    comment: "Excellent quality wheat. Very clean and natural.",
    date: "2024-03-15",
  },
  {
    id: "rev-2",
    productId: "2",
    userId: "user-2",
    userName: "Kiran Devi",
    rating: 4,
    comment: "Rice is good, but delivery was a bit late.",
    date: "2024-03-16",
  },
];

export const useReviewStore = create<ReviewState>((set, get) => ({
  reviews: initialReviews,
  addReview: (review) => {
    const newReview: Review = {
      ...review,
      id: `rev-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString().split("T")[0],
    };
    set((state) => ({ reviews: [newReview, ...state.reviews] }));
  },
  getReviewsByProductId: (productId) => {
    return get().reviews.filter((r) => r.productId === productId);
  },
  getAverageRating: (productId) => {
    const productReviews = get().reviews.filter(
      (r) => r.productId === productId,
    );
    if (productReviews.length === 0) return { average: 0, count: 0 };
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    return {
      average: Math.round((sum / productReviews.length) * 10) / 10,
      count: productReviews.length,
    };
  },
}));
