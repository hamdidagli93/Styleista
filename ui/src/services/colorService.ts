import api from "./api";

export interface Color {
  id: string;
  name: string;
  hexCode: string;
}

interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

const ENDPOINT = "/colors";

export const getColors = async () => {
  const response = await api.get<ServiceResponse<Color[]>>(ENDPOINT);
  return response.data;
};

export const createColor = async (color: { name: string; hexCode: string }) => {
  const response = await api.post<ServiceResponse<string>>(ENDPOINT, color);
  return response.data;
};

export const deleteColor = async (id: string) => {
  const response = await api.delete<ServiceResponse<boolean>>(`${ENDPOINT}/${id}`);
  return response.data;
};

export const updateColor = async (color: { id: string; name: string; hexCode: string }) => {
  const response = await api.put<ServiceResponse<boolean>>(ENDPOINT, color);
  return response.data;
};