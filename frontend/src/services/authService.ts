import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export type UserRole = "PATIENT" | "DOCTOR" | "SUPER_ADMIN";

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: "MALE" | "FEMALE" | "OTHER";
}

export interface LoginRequest {
  email: string;
  password: string;
}

export type LoginData = LoginRequest;

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    userId: number;
    fullName: string;
    email: string;
    role: UserRole;
  };
}

export const registerUser = async (
  payload: RegisterRequest
): Promise<AuthResponse> => {
  const response = await api.post("/auth/register", payload);
  return response.data;
};

export const loginUser = async (
  payload: LoginRequest
): Promise<AuthResponse> => {
  const response = await api.post("/auth/login", payload);
  return response.data;
};

export const authService = {
  register: registerUser,
  login: loginUser,
};