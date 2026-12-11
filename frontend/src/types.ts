export type TaskStatus = "TODO" | "IN_PROGRESS" | "TESTING" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface User {
    id: number;
    name: string;
    email : string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface ProjectStats {
    total: number;
    done: number;
    progress: number;
}

export interface Project {
    id: number;
    name: string;
    description: string | null;
    color: string;
    userId: number;
    createdAt: string;
    stats?: ProjectStats;
}

export interface Task {
    id: number;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    tag: string;
    position: number;
    projectId: number;
    createdAt: string;
}

export interface ProjectWithTasks extends Project {
    tasks: Task[];
}