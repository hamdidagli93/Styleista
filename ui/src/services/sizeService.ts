import api from "./api";

export interface Size {
  id: string;
  name: string;
}

interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

const ENDPOINT = "/sizes";

export const getSizes = async () => {
  const response = await api.get<ServiceResponse<Size[]>>(ENDPOINT);
  return response.data;
};

export const createSize = async (name: string) => {
  const response = await api.post<ServiceResponse<string>>(ENDPOINT, { name });
  return response.data;
};

export const deleteSize = async (id: string) => {
  const response = await api.delete<ServiceResponse<boolean>>(`${ENDPOINT}/${id}`);
  return response.data;
};

export const updateSize = async (size: { id: string; name: string }) => {
  const response = await api.put<ServiceResponse<boolean>>(ENDPOINT, size);
  return response.data;
};