import type {
  AuditLogEntry,
  Batch,
  Correction,
  HostBatchRow,
  HostSummary,
  Remark,
  RemarkType,
  Session,
  User,
} from "@/types";
import { mockApi } from "./mock";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

async function http<T>(path: string, init?: RequestInit, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

// Single switch point: NEXT_PUBLIC_USE_MOCK_DATA=false routes every call
// below to the real FastAPI backend instead of the in-memory mock module.
export const api = {
  getBatches: (): Promise<Batch[]> => (USE_MOCK ? mockApi.getBatches() : http("/api/batches")),

  getBatch: (id: string): Promise<Batch> => (USE_MOCK ? mockApi.getBatch(id) : http(`/api/batches/${id}`)),

  getBatchSessions: (batchId: string): Promise<Session[]> =>
    USE_MOCK ? mockApi.getBatchSessions(batchId) : http(`/api/batches/${batchId}/sessions`),

  getHosts: (): Promise<HostBatchRow[]> => (USE_MOCK ? mockApi.getHosts() : http("/api/hosts")),

  getHost: (id: string): Promise<HostSummary> => (USE_MOCK ? mockApi.getHost(id) : http(`/api/hosts/${id}`)),

  getHostSessions: (hostId: string): Promise<Session[]> =>
    USE_MOCK ? mockApi.getHostSessions(hostId) : http(`/api/hosts/${hostId}/sessions`),

  getSession: (id: string): Promise<Session> => (USE_MOCK ? mockApi.getSession(id) : http(`/api/sessions/${id}`)),

  createRemark: (sessionId: string, input: { remarkType: RemarkType; body: string }, token?: string): Promise<Remark> =>
    USE_MOCK
      ? mockApi.createRemark(sessionId, input)
      : http(`/api/sessions/${sessionId}/remarks`, { method: "POST", body: JSON.stringify(input) }, token),

  getRemarks: (sessionId: string): Promise<Remark[]> =>
    USE_MOCK ? mockApi.getRemarks(sessionId) : http(`/api/sessions/${sessionId}/remarks`),

  createCorrection: (
    sessionId: string,
    input: { fieldName: string; newValue: string; reason?: string },
    token?: string
  ): Promise<Correction> =>
    USE_MOCK
      ? mockApi.createCorrection(sessionId, input)
      : http(`/api/sessions/${sessionId}/corrections`, { method: "POST", body: JSON.stringify(input) }, token),

  getCorrections: (sessionId: string): Promise<Correction[]> =>
    USE_MOCK ? mockApi.getCorrections(sessionId) : http(`/api/sessions/${sessionId}/corrections`),

  getHistory: (): Promise<AuditLogEntry[]> => (USE_MOCK ? mockApi.getHistory() : http("/api/history")),

  getUsers: (token?: string): Promise<User[]> => (USE_MOCK ? mockApi.getUsers() : http("/api/users", {}, token)),

  createUser: (
    input: { email: string; name: string; role: string; password: string },
    token?: string
  ): Promise<User> =>
    USE_MOCK
      ? mockApi.createUser(input)
      : http("/api/users", { method: "POST", body: JSON.stringify(input) }, token),

  updateUserRole: (userId: number, role: string, token?: string): Promise<User> =>
    USE_MOCK
      ? mockApi.updateUserRole(userId, role)
      : http(`/api/users/${userId}/role`, { method: "PATCH", body: JSON.stringify({ role }) }, token),

  updateUserBatches: (userId: number, batchIds: number[], token?: string): Promise<User> =>
    USE_MOCK
      ? mockApi.updateUserBatches(userId, batchIds)
      : http(`/api/users/${userId}/batches`, { method: "PUT", body: JSON.stringify({ batchIds }) }, token),

  updateUserStatus: (userId: number, isActive: boolean, token?: string): Promise<User> =>
    USE_MOCK
      ? mockApi.updateUserStatus(userId, isActive)
      : http(`/api/users/${userId}/status`, { method: "PATCH", body: JSON.stringify({ isActive }) }, token),
};
