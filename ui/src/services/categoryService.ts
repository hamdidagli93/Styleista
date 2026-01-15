import api from "./api";

export interface Category {
  id: string;
  name: string;
  parentId?: string | null;
}

export interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message: string;
  errors?: string[];
}

export const getCategories = async (): Promise<ServiceResponse<Category[]>> => {
  const response = await api.get("/categories");
  return response.data;
};

export const createCategory = async (name: string, parentId?: string | null) => {
  const payload = { name, parentId: parentId || null };
  const response = await api.post("/categories", payload);
  return response.data;
};

export const updateCategory = async (category: { id: string; name: string; parentId?: string | null }) => {
  const response = await api.put("/categories", category);
  return response.data;
};

export const deleteCategory = async (id: string) => {
  const response = await api.delete(`/categories/${id}`);
  return response.data;
};