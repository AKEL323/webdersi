
import api from "./client";
import type {
  AuthResponse,
  User,
} from "../types/api";

interface RegisterData {
  name: string;
  email: string;
  password: string;
}

interface LoginData {
  email: string;
  password: string;
}

// Yeni kullanıcı kaydı.
export async function register(
  user: RegisterData
): Promise<User> {
  const response = await api.post<User>(
    "/auth/register",
    user
  );

  return response.data;
}

// Kullanıcı girişi.
export async function login(
  credentials: LoginData
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
}

// Mevcut token'ın sahibini getirir.
export async function getCurrentUser(): Promise<User> {
  const response = await api.get<User>("/auth/me");
  return response.data;
}
