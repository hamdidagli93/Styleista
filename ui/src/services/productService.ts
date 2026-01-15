import api from "./api.ts";


export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  categoryName: string;
  coverImage: string | null;
  defaultVariantId: string | null;
}

// 1. Ürün Detay Tipi (Frontend'de detay sayfasında kullanılır)
export interface ProductDetail {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryName: string;
  categoryId: string;
  images: ProductImage[];
  variants: ProductVariant[];
}

export interface ProductImage {
  path: string;
  isMain: boolean;
}

// Detay sayfasındaki varyant gösterimi için
export interface ProductVariant {
  id: string;
  colorName: string;
  sizeName: string;
  stockQuantity: number;
}

// 2. Ürün Ekleme/Güncelleme Tipleri (Admin formunda kullanılır)
export interface ProductVariantRequest {
  colorId: string;
  sizeId: string;
  stockQuantity: number;
}

export interface CreateProductRequest {
  id?: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  coverImage: string | null;
  variants: ProductVariantRequest[]; 
}

export interface ProductResponse {
  success: boolean;
  message: string;
  data: any;
}

// --- FONKSİYONLAR ---

export const getProducts = async () => {
  const response = await api.get("/products");
  return response.data;
};

export const getProductDetail = async (id: string) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

export const createProduct = async (product: CreateProductRequest) => {
  const response = await api.post("/products", product);
  return response.data;
};

export const updateProduct = async (product: any) => {
  const response = await api.put("/products", product);
  return response.data;
};

export const deleteProduct = async (id: string) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

export const searchProducts = async (query: string, limit: number = 10) => {
  const response = await api.get(`/products/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  return response.data;
};

export interface ProductFilter {
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  colorIds?: string[];
  sizeIds?: string[];
  sortBy?: string; // price_asc, price_desc, name_asc, name_desc, newest
}

export const filterProducts = async (filter: ProductFilter) => {
  const params = new URLSearchParams();
  
  if (filter.categoryId) params.append("categoryId", filter.categoryId);
  if (filter.minPrice !== undefined) params.append("minPrice", filter.minPrice.toString());
  if (filter.maxPrice !== undefined) params.append("maxPrice", filter.maxPrice.toString());
  if (filter.colorIds?.length) filter.colorIds.forEach(id => params.append("colorIds", id));
  if (filter.sizeIds?.length) filter.sizeIds.forEach(id => params.append("sizeIds", id));
  if (filter.sortBy) params.append("sortBy", filter.sortBy);

  const response = await api.get(`/products/filter?${params.toString()}`);
  return response.data;
};