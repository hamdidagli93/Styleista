import axios from "axios";

const BASE_URL = "https://localhost:7011/api"; 

const api = axios.create({
  baseURL: BASE_URL,
});

// 1. İstek Interceptor'ı: Her isteğe Token ekler
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Cevap Interceptor'ı: 401 (Yetkisiz) hatasını yakalar
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Oturum süresi doldu.");
      
      // Tokenları temizle
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("role");
      localStorage.removeItem("tokenExpiration");

      // Login sayfasında değilsek yönlendir
      if (window.location.pathname !== "/login") {
         window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;