import api from "./api";

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: number;
  discountTypeText: string;
  discountValue: number;
  minimumOrderAmount: number | null;
  maximumDiscountAmount: number | null;
  startDate: string;
  endDate: string;
  usageLimit: number | null;
  usedCount: number;
  usageLimitPerUser: number | null;
  isPublic: boolean;
  assignedUserCount: number;
  isActive: boolean;
  isValid: boolean;
}

export interface CreateCouponDto {
  code: string;
  description: string;
  discountType: number;
  discountValue: number;
  minimumOrderAmount?: number | null;
  maximumDiscountAmount?: number | null;
  startDate: string;
  endDate: string;
  usageLimit?: number | null;
  usageLimitPerUser?: number | null;
  isPublic: boolean;
}

export interface UpdateCouponDto extends CreateCouponDto {
  isActive: boolean;
}

export interface ApplyCouponResult {
  success: boolean;
  message: string;
  couponCode: string;
  discountType: number;
  discountAmount: number;
  originalTotal: number;
  newTotal: number;
  freeShipping: boolean;
}

export interface UserCoupon {
  id: string;
  code: string;
  description: string;
  discountType: number;
  discountTypeText: string;
  discountValue: number;
  minimumOrderAmount: number | null;
  endDate: string;
  isValid: boolean;
}

interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

// Admin
export const getAllCoupons = async () => {
  const response = await api.get<ServiceResponse<Coupon[]>>("/coupons/admin/all");
  return response.data;
};

export const getCouponById = async (id: string) => {
  const response = await api.get<ServiceResponse<Coupon>>(`/coupons/admin/${id}`);
  return response.data;
};

export const createCoupon = async (dto: CreateCouponDto) => {
  const response = await api.post<ServiceResponse<Coupon>>("/coupons/admin", dto);
  return response.data;
};

export const updateCoupon = async (id: string, dto: UpdateCouponDto) => {
  const response = await api.put<ServiceResponse<Coupon>>(`/coupons/admin/${id}`, dto);
  return response.data;
};

export const deleteCoupon = async (id: string) => {
  const response = await api.delete<ServiceResponse<boolean>>(`/coupons/admin/${id}`);
  return response.data;
};

export const toggleCouponActive = async (id: string) => {
  const response = await api.put<ServiceResponse<boolean>>(`/coupons/admin/${id}/toggle`);
  return response.data;
};

// Kullanıcı atama
export const assignCouponToUsers = async (couponId: string, userIds: string[]) => {
  const response = await api.post<ServiceResponse<boolean>>(`/coupons/admin/${couponId}/assign`, userIds);
  return response.data;
};

export const removeUserFromCoupon = async (couponId: string, userId: string) => {
  const response = await api.delete<ServiceResponse<boolean>>(`/coupons/admin/${couponId}/users/${userId}`);
  return response.data;
};

// Müşteri
export const validateCoupon = async (code: string, cartTotal: number) => {
  const response = await api.post<ServiceResponse<ApplyCouponResult>>("/coupons/validate", {
    code,
    cartTotal
  });
  return response.data;
};

export const getMyCoupons = async () => {
  const response = await api.get<ServiceResponse<UserCoupon[]>>("/coupons/my-coupons");
  return response.data;
};