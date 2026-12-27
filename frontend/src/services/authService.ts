import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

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

export const registerUser = async (payload: RegisterRequest) => {
  const response = await api.post("/auth/register", payload);
  return response.data;
};

export const loginUser = async (payload: LoginRequest) => {
  const response = await api.post("/auth/login", payload);
  return response.data;
};

export const authService = {
  register: registerUser,
  login: loginUser,
};