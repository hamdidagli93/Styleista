import api from "./api";

export interface CreateOrderRequest {
  addressId: string;
}

interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

export const createOrder = async (addressId: string) => {
  const payload: CreateOrderRequest = { addressId };
  
  const response = await api.post<ServiceResponse<string>>("/orders", payload);
  
  return response.data;
};

export interface OrderItem {
  productName: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  orderCode: string;
  totalAmount: number;
  status: string;
  createdDate: string;
  orderItems: OrderItem[];
}

export const getMyOrders = async () => {
  const response = await api.get<ServiceResponse<Order[]>>("/orders");
  return response.data;
};


export const getAllOrdersAdmin = async () => {
  const response = await api.get<ServiceResponse<Order[]>>("/orders/admin/all");
  return response.data;
};

export const updateOrderStatus = async (orderId: string, status: string) => {
  const payload = { orderId, status };
  const response = await api.put<ServiceResponse<boolean>>("/orders/admin/status", payload);
  return response.data;
};