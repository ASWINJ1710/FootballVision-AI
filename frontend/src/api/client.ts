import axios, { AxiosError } from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('fv_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface ApiErrorInfo {
  message: string;
  status?: number;
  isNetworkError: boolean;
}

export function normalizeApiError(error: unknown): ApiErrorInfo {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{ detail?: string; message?: string }>;
    if (!axiosErr.response) {
      return {
        message: 'Backend server unreachable at ' + API_BASE_URL,
        isNetworkError: true,
      };
    }
    return {
      message:
        axiosErr.response.data?.detail ||
        axiosErr.response.data?.message ||
        `Request failed with status ${axiosErr.response.status}`,
      status: axiosErr.response.status,
      isNetworkError: false,
    };
  }
  return {
    message: error instanceof Error ? error.message : 'Unexpected error',
    isNetworkError: false,
  };
}
