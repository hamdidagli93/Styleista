import api from "./api";

export interface Address {
  id: string;
  title: string;
  cityId: string;
  cityName: string;
  districtId: string;
  districtName: string;
  fullAddress: string;
  zipCode?: string;
  type: number;
}

export interface CreateAddressDto {
  title: string;
  cityId: string;
  districtId: string;
  fullAddress: string;
  zipCode?: string;
  type: number;
}

export interface UpdateAddressDto extends CreateAddressDto {}

export const getAddresses = async (): Promise<Address[]> => {
  const res = await api.get("/addresses");
  return res.data.success ? res.data.data : [];
};

export const getAddressById = async (id: string): Promise<Address | null> => {
  const res = await api.get(`/addresses/${id}`);
  return res.data.success ? res.data.data : null;
};

export const createAddress = async (data: CreateAddressDto): Promise<boolean> => {
  const res = await api.post("/addresses", data);
  return res.data.success;
};

export const updateAddress = async (id: string, data: UpdateAddressDto): Promise<boolean> => {
  const res = await api.put(`/addresses/${id}`, data);
  return res.data.success;
};

export const deleteAddress = async (id: string): Promise<boolean> => {
  const res = await api.delete(`/addresses/${id}`);
  return res.data.success;
};