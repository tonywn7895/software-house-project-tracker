import type {
    AuthResponse,
    Project,
    ProjectWithTasks,
    Task,
    TaskPriority,
    TaskStatus,
    User,
} from "./types";

const API_URL = process.env.BUN_PUBLIC_API_URL || "http://localhost:3000";
const TOKEN_KEY = "tracker_jwt_token";

export const tokenStorage = {
    get: () => localStorage.getItem(TOKEN_KEY),
    set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
    clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = tokenStorage.get();
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string>),
    };

    if (token){
        headers["Authorization"] = `Bearer ${token}`;

    }

    const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(data.message || `Request failed(${res.status})`);
    }

    return data as T;
}

//รวม Enpoint ทั้งหมดเพื่อให้ง่ายต่อการเรียกใช้งาน
export const api = {
    auth: {
        demoLogin: () => request<AuthResponse>("/api/auth/demo", { method: "POST"}),
        login: (email: string, password:string) =>
            request<AuthResponse>("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ email,password}),
            }),
            register: (name: string, email: string, password: string) =>
                request<AuthResponse>("/api/auth/register", {
                    method: "POST",
                    body: JSON.stringify({ name, email, password}),
                }),
                me: () => request<{user:User}>("/api/auth/me"),
            },
            projects: {
                list: () => request<Project[]>("/api/projects"),
                get: (id: number) => request<ProjectWithTasks>(`/api/projects/${id}`), 
                create: (payload: { name: string; description?: string | null; color?: string }) =>
                    request<Project>("/api/projects",{
                        method: "POST",
                        body: JSON.stringify(payload),
                    }),
                    delete: (id: number) =>
                        request<{ message: string; id:number }>(`/api/projects/${id}`,{
                            method: "DELETE",
                        }),
            },

            tasks: {
                create: (payload: {
                    title: string;
                    description?: string;
                    status?: TaskStatus;
                    priority?: TaskPriority;
                    tag?: string;
                    projectId: number;                    
            }) =>
                request<Task>("/api/tasks", {
                    method: "POST",
                    body: JSON.stringify(payload),
                }),
                update: (
                    id: number,
                    payload: Partial<{
                        title: string;
                        description: string;
                        status: TaskStatus;
                        priority: TaskPriority;
                        tag: string;
                        position: number;
                    }>
                ) =>
                    request<Task>(`/api/tasks/${id}`,{
                        method: "PATCH",
                        body: JSON.stringify(payload),
                    }),
                    delete: (id: number) =>
                        request<{ message: string; id: number }>(`/api/tasks/${id}`,{
                            method: "DELETE",
                }),
    },
};