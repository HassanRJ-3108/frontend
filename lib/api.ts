/**
 * API client with Better Auth session token integration
 */
import axios from 'axios';
import type { Task, TaskCreate, TaskUpdate } from './types';
import { authClient } from './auth-client';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001';

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Get Better Auth session token
async function getAuthToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;

  // Get session from Better Auth
  const session = await authClient.getSession();

  if (!session?.data?.session?.token) {
    return null;
  }

  return session.data.session.token;
}

// Request interceptor to attach Better Auth session token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      window.location.href = '/signin';
    }
    return Promise.reject(error);
  }
);

export const api = {
  getTasks: async (userId: string, params?: { status?: string; sort?: string; order?: string }): Promise<Task[]> => {
    const { data } = await apiClient.get(`/api/${userId}/tasks`, { params });
    return data;
  },

  createTask: async (userId: string, task: TaskCreate): Promise<Task> => {
    const { data } = await apiClient.post(`/api/${userId}/tasks`, task);
    return data;
  },

  updateTask: async (userId: string, taskId: number, updates: TaskUpdate): Promise<Task> => {
    const { data } = await apiClient.put(`/api/${userId}/tasks/${taskId}`, updates);
    return data;
  },

  deleteTask: async (userId: string, taskId: number): Promise<void> => {
    await apiClient.delete(`/api/${userId}/tasks/${taskId}`);
  },

  toggleComplete: async (userId: string, taskId: number): Promise<Task> => {
    const { data } = await apiClient.patch(`/api/${userId}/tasks/${taskId}/complete`);
    return data;
  },
};
