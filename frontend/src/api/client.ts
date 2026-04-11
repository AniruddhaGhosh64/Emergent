import { Pipeline, Analysis, TokenResponse } from "../types";

const API_URL = process.env.REACT_APP_BACKEND_URL;

function getToken(): string | null {
  return sessionStorage.getItem("token");
}

function setToken(token: string): void {
  sessionStorage.setItem("token", token);
}

function removeToken(): void {
  sessionStorage.removeItem("token");
}

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...getHeaders(), ...(options.headers as Record<string, string> || {}) },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const tokenStore = { getToken, setToken, removeToken };

export const api = {
  auth: {
    register: (email: string, password: string, name: string) =>
      request<TokenResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, name }),
      }),
    login: (email: string, password: string) =>
      request<TokenResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    guest: () =>
      request<TokenResponse>("/api/auth/guest", { method: "POST" }),
    me: () => request<TokenResponse["user"]>("/api/auth/me"),
  },
  pipelines: {
    list: () => request<Pipeline[]>("/api/pipelines"),
    get: (id: string) => request<Pipeline>(`/api/pipelines/${id}`),
    create: (data: { name: string; description?: string; nodes?: any[]; edges?: any[] }) =>
      request<Pipeline>("/api/pipelines", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: { name?: string; description?: string; nodes?: any[]; edges?: any[] }) =>
      request<Pipeline>(`/api/pipelines/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<{ status: string }>(`/api/pipelines/${id}`, { method: "DELETE" }),
    templates: () => request<Pipeline[]>("/api/pipelines/templates"),
    clone: (id: string) =>
      request<Pipeline>(`/api/pipelines/${id}/clone`, { method: "POST" }),
    import: (data: { name: string; description?: string; nodes: any[]; edges: any[] }) =>
      request<Pipeline>("/api/pipelines/import", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },
  analysis: {
    analyze: (pipelineId: string) =>
      request<Analysis>(`/api/pipelines/${pipelineId}/analyze`, { method: "POST" }),
    get: (pipelineId: string) =>
      request<Analysis>(`/api/pipelines/${pipelineId}/analysis`),
  },
};
