import { useCallback } from "react";
import { useAuth } from "@clerk/react";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function apiRequest(path, options = {}, token = null) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function useApi() {
  const { getToken } = useAuth();

  return useCallback(
    async (path, options = {}) => {
      const token = await getToken();
      return apiRequest(path, options, token);
    },
    [getToken]
  );
}
