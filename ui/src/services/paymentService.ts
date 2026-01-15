import api from "./api";

export interface InitiatePaymentDto {
  addressId: string;
  couponCode?: string;
}

export interface PaymentResult {
  success: boolean;
  message: string;
  paymentPageUrl?: string;
  checkoutFormContent?: string;
  token?: string;
}

export interface PaymentCompleteResult {
  success: boolean;
  message: string;
  orderId?: string;
}

export async function initiatePayment(dto: InitiatePaymentDto) {
  const res = await api.post("/payment/initiate", dto);
  return res.data;
}

export async function completePayment(token: string) {
  const res = await api.post("/payment/complete", { token });
  return res.data;
}