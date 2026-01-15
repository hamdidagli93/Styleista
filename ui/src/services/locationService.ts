import api from "./api";

export interface City {
  id: string;
  name: string;
  plateCode: string;
}

export interface District {
  id: string;
  name: string;
}

export const getCities = async (): Promise<City[]> => {
  const res = await api.get("/location/cities");
  return res.data;
};

export const getDistricts = async (cityId: string): Promise<District[]> => {
  const res = await api.get(`/location/cities/${cityId}/districts`);
  return res.data;
};