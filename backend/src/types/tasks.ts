export const TASK_STATUSES = ["pending", "in_progress", "completed"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
export const DEFAULT_STATUS: TaskStatus = "pending";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: string | null; // "YYYY-MM-DD"
  created_at: Date;
  updated_at: Date;
  project_id: number | null;
  project_name: string | null;
}

// What the db layer needs. Nulls mean "not provided".
export interface NewTask {
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: string | null;
  project_id: number | null;
}

export interface TaskPatch {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  due_date?: string | null;
  project_id?: number | null;
}
