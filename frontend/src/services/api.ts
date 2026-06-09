import axios from "axios";

const API_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: API_URL,
});

// Interceptor to inject JWT token into requests automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authService = {
  register: async (name: string, email: string, password: string) => {
    const response = await api.post("/auth/register", { name, email, password });
    return response.data;
  },
  login: async (email: string, password: string) => {
    const response = await api.post("/auth/login", { email, password });
    if (response.data.access_token) {
      localStorage.setItem("token", response.data.access_token);
    }
    return response.data;
  },
  logout: () => {
    localStorage.removeItem("token");
  },
  isAuthenticated: () => {
    return !!localStorage.getItem("token");
  },
};

export interface Project {
  id: number;
  name: string;
  description: string | null;
  owner_id: number;
}

export const projectService = {
  getAll: async (): Promise<Project[]> => {
    const response = await api.get("/projects");
    return response.data;
  },
  getById: async (id: number): Promise<Project> => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },
  create: async (name: string, description?: string): Promise<Project> => {
    const response = await api.post("/projects", { name, description });
    return response.data;
  },
  update: async (id: number, name: string, description?: string): Promise<Project> => {
    const response = await api.put(`/projects/${id}`, { name, description });
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },
};

export type TaskStatus = "todo" | "in_progress" | "done";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  project_id: number;
  created_at: string;
}

export const taskService = {
  getByProject: async (projectId: number): Promise<Task[]> => {
    const response = await api.get(`/tasks/project/${projectId}`);
    return response.data;
  },
  create: async (task: {
    title: string;
    description?: string;
    status?: TaskStatus;
    project_id: number;
  }): Promise<Task> => {
    const response = await api.post("/tasks", task);
    return response.data;
  },
  update: async (
    id: number,
    taskData: {
      title?: string;
      description?: string | null;
      status?: TaskStatus;
    }
  ): Promise<Task> => {
    const response = await api.put(`/tasks/${id}`, taskData);
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};

export default api;
