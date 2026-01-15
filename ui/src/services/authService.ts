import api from "./api";

// ============ INTERFACES ============

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  expiration: string;
  userId: string;
  role: string;
}

export interface ProfileResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdDate: string;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message: string;
  errors: string[] | null;
}

// ============ AUTH FUNCTIONS ============

export const login = async (data: LoginRequest) => {
  try {
    const response = await api.post<ServiceResponse<AuthResponse>>("/auth/login", data);
    return response.data;
  } catch (err: any) {
    if (err.response?.data) {
      return err.response.data as ServiceResponse<AuthResponse>;
    }
    return {
      success: false,
      message: "Bağlantı hatası. Lütfen tekrar deneyin.",
      data: null as any,
      errors: null
    };
  }
};

export const register = async (data: RegisterRequest) => {
  const response = await api.post<ServiceResponse<boolean>>("/auth/register", data);
  return response.data;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  localStorage.removeItem("role");
  window.location.href = "/"; 
};

// ============ PROFILE FUNCTIONS ============

export const getProfile = async () => {
  try {
    const response = await api.get<ServiceResponse<ProfileResponse>>("/auth/profile");
    return response.data;
  } catch (err: any) {
    if (err.response?.data) {
      return err.response.data as ServiceResponse<ProfileResponse>;
    }
    return {
      success: false,
      message: "Profil bilgileri alınamadı.",
      data: null as any,
      errors: null
    };
  }
};

export const updateProfile = async (data: UpdateProfileRequest) => {
  try {
    const response = await api.put<ServiceResponse<boolean>>("/auth/profile", data);
    return response.data;
  } catch (err: any) {
    if (err.response?.data) {
      return err.response.data as ServiceResponse<boolean>;
    }
    return {
      success: false,
      message: "Profil güncellenemedi.",
      data: false,
      errors: null
    };
  }
};

export const changePassword = async (data: ChangePasswordRequest) => {
  try {
    const response = await api.put<ServiceResponse<boolean>>("/auth/change-password", data);
    return response.data;
  } catch (err: any) {
    if (err.response?.data) {
      return err.response.data as ServiceResponse<boolean>;
    }
    return {
      success: false,
      message: "Şifre değiştirilemedi.",
      data: false,
      errors: null
    };
  }
};