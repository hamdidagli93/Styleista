import api from "./api";

export interface Favorite {
  id: string;
  productId: string;
  productName: string;
  price: number;
  categoryName: string;
  coverImage: string | null;
  addedDate: string;
}

interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

export const getMyFavorites = async () => {
  const response = await api.get<ServiceResponse<Favorite[]>>("/favorites");
  return response.data;
};

export const getFavoriteIds = async () => {
  const response = await api.get<ServiceResponse<string[]>>("/favorites/ids");
  return response.data;
};

export const addToFavorites = async (productId: string) => {
  const response = await api.post<ServiceResponse<boolean>>(`/favorites/${productId}`);
  return response.data;
};

export const removeFromFavorites = async (productId: string) => {
  const response = await api.delete<ServiceResponse<boolean>>(`/favorites/${productId}`);
  return response.data;
};

export const isFavorite = async (productId: string) => {
  const response = await api.get<ServiceResponse<boolean>>(`/favorites/check/${productId}`);
  return response.data;
};