import api from "./api";

export interface Comment {
  id: string;
  productId: string;
  productName: string;
  userName: string;
  text: string;
  starRating: number;
  isApproved: boolean;
  createdDate: string;
}

export interface CreateCommentDto {
  productId: string;
  text: string;
  starRating: number;
}

interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

export const getProductComments = async (productId: string) => {
  const response = await api.get<ServiceResponse<Comment[]>>(`/productcomments/product/${productId}`);
  return response.data;
};

export const getProductRating = async (productId: string) => {
  const response = await api.get<ServiceResponse<number>>(`/productcomments/product/${productId}/rating`);
  return response.data;
};

export const addComment = async (dto: CreateCommentDto) => {
  const response = await api.post<ServiceResponse<Comment>>("/productcomments", dto);
  return response.data;
};

export const hasUserCommented = async (productId: string) => {
  const response = await api.get<ServiceResponse<boolean>>(`/productcomments/check/${productId}`);
  return response.data;
};

export const getAllComments = async () => {
  const response = await api.get<ServiceResponse<Comment[]>>("/productcomments/admin/all");
  return response.data;
};

export const approveComment = async (commentId: string) => {
  const response = await api.put<ServiceResponse<boolean>>(`/productcomments/admin/approve/${commentId}`);
  return response.data;
};

export const rejectComment = async (commentId: string) => {
  const response = await api.put<ServiceResponse<boolean>>(`/productcomments/admin/reject/${commentId}`);
  return response.data;
};

export const deleteComment = async (commentId: string) => {
  const response = await api.delete<ServiceResponse<boolean>>(`/productcomments/admin/${commentId}`);
  return response.data;
};