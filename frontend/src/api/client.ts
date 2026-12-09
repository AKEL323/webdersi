import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!apiBaseUrl) {
  throw new Error(
    "VITE_API_BASE_URL tanımlı değil. frontend/.env dosyasını kontrol edin."
  );
}

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

// Her istekte kayıtlı token'ı otomatik gönderir.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Backend hatalarını kullanıcıya anlaşılır mesajlara dönüştürür.
interface ApiErrorResponse {
  error?: {
    message?: string;
  };
}

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return "Beklenmeyen bir hata oluştu.";
  }

  if (!error.response) {
    return "Sunucuya ulaşılamadı.";
  }

  switch (error.response.status) {
    case 401:
      return "Giriş yapmalısınız.";

    case 403:
      return "Bu etkinlik size ait değil.";

    case 404:
      return "Kayıt bulunamadı.";

    default:
      return (
        error.response.data?.error?.message ??
        "Bir hata oluştu."
      );
  }
}

export default api;