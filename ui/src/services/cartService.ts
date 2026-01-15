import api from "./api";

interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

export const addToCart = async (productVariantId: string, quantity: number) => {
  const payload = {
    productVariantId: productVariantId,
    quantity: quantity
  };
  const response = await api.post<ServiceResponse<boolean>>("/carts", payload);
  return response.data;
};

// Sepet Tip Tanımı (Backend DTO ile aynı olmalı)
export interface CartItem {
  id: string;  // Silme ve güncelleme için gerekli
  productVariantId: string;
  productName: string;
  price: number;
  quantity: number;
  imagePath: string;
  colorName: string;  // Renk bilgisi
  sizeName: string;   // Beden bilgisi
}

export interface Cart {
  id: string;
  totalPrice: number;
  cartItems: CartItem[];
}

// Sepeti getir
export const getMyCart = async () => {
  const response = await api.get<ServiceResponse<Cart>>("/carts");
  return response.data;
};

// Sepetten ürün sil
export const removeFromCart = async (cartItemId: string) => {
  const response = await api.delete<ServiceResponse<boolean>>(`/carts/${cartItemId}`);
  return response.data;
};

// Miktar güncelle
export const updateCartItemQuantity = async (cartItemId: string, quantity: number) => {
  const response = await api.put<ServiceResponse<boolean>>(`/carts/${cartItemId}`, { quantity });
  return response.data;
};

// Sepeti temizle
export const clearCart = async () => {
  const response = await api.delete<ServiceResponse<boolean>>("/carts");
  return response.data;
};