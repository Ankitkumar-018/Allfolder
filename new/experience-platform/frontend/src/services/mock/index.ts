import type { Correction, Remark, RemarkType, User } from "@/types";
import { mockAuditLog, mockBatches, mockHostSummary, mockHosts, mockSessions, mockUsers } from "./data";

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));

const mockRemarks: Remark[] = [];
const mockCorrections: Correction[] = [];
let nextId = 1000;

export const mockApi = {
  async getBatches() {
    await delay();
    return mockBatches;
  },
  async getBatch(id: string) {
    await delay();
    const batch = mockBatches.find((b) => String(b.id) === id);
    if (!batch) throw new Error(`Batch ${id} not found`);
    return batch;
  },
  async getBatchSessions(batchId: string) {
    await delay();
    return mockSessions.filter((s) => String(s.batchId) === batchId);
  },
  async getHosts() {
    await delay();
    return mockHosts;
  },
  async getHost(id: string) {
    await delay();
    return mockHostSummary(Number(id));
  },
  async getHostSessions(hostId: string) {
    await delay();
    return mockSessions.filter((s) => String(s.hostId) === hostId);
  },
  async getSession(id: string) {
    await delay();
    const session = mockSessions.find((s) => String(s.id) === id);
    if (!session) throw new Error(`Session ${id} not found`);
    return session;
  },
  async createRemark(sessionId: string, input: { remarkType: RemarkType; body: string }) {
    await delay();
    const remark: Remark = { id: nextId++, sessionId: Number(sessionId), userId: 0, createdAt: new Date().toISOString(), ...input };
    mockRemarks.unshift(remark);
    return remark;
  },
  async getRemarks(sessionId: string) {
    await delay();
    return mockRemarks.filter((r) => String(r.sessionId) === sessionId);
  },
  async createCorrection(sessionId: string, input: { fieldName: string; newValue: string; reason?: string }) {
    await delay();
    const correction: Correction = {
      id: nextId++,
      sessionId: Number(sessionId),
      userId: 0,
      oldValue: null,
      reason: input.reason ?? null,
      createdAt: new Date().toISOString(),
      fieldName: input.fieldName,
      newValue: input.newValue,
    };
    mockCorrections.unshift(correction);
    return correction;
  },
  async getCorrections(sessionId: string) {
    await delay();
    return mockCorrections.filter((c) => String(c.sessionId) === sessionId);
  },
  async getHistory() {
    await delay();
    return mockAuditLog;
  },
  async getUsers() {
    await delay();
    return mockUsers;
  },
  async createUser(input: { email: string; name: string; role: string; password: string }) {
    await delay();
    if (mockUsers.some((u) => u.email === input.email)) {
      throw new Error("A user with this email already exists");
    }
    const user: User = {
      id: nextId++,
      email: input.email,
      name: input.name,
      role: input.role as User["role"],
      isActive: true,
      assignedBatches: [],
    };
    mockUsers.push(user);
    return user;
  },
  async updateUserRole(userId: number, role: string) {
    await delay();
    const user = mockUsers.find((u) => u.id === userId);
    if (!user) throw new Error("User not found");
    user.role = role as User["role"];
    return user;
  },
  async updateUserBatches(userId: number, batchIds: number[]) {
    await delay();
    const user = mockUsers.find((u) => u.id === userId);
    if (!user) throw new Error("User not found");
    user.assignedBatches = mockBatches.filter((b) => batchIds.includes(b.id)).map((b) => ({ id: b.id, name: b.name }));
    return user;
  },
  async updateUserStatus(userId: number, isActive: boolean) {
    await delay();
    const user = mockUsers.find((u) => u.id === userId);
    if (!user) throw new Error("User not found");
    user.isActive = isActive;
    return user;
  },
};
