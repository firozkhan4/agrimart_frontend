import { useProductStore } from "../store/useProductStore";

const baseUrl = import.meta.env.VITE_API_URL + "/api/products";

export const useProduct = () => {
  const { products, setProducts } = useProductStore();

  const fetchProducts = async () => {
    const response = await fetch(baseUrl);
    const data = await response.json();
    setProducts(data);
    return data;
  };

  return { products, fetchProducts };
};
