import type { TaskStatus } from "./tasks.js";

export const QUERY_KEYS = [
  "status",
  "due_before",
  "due_after",
  "q",
  "sort",
  "sortOrder",
  "page",
  "limit",
  "project_id",
] as const;
export const SORT_WHITELIST = ["created_at", "title", "description", "due_date", "status", "project_id"] as const;
export const SORT_ORDER_WHITELIST = ["asc", "desc"] as const;

export type QueryKey = (typeof QUERY_KEYS)[number];
export type SortOrder = (typeof SORT_ORDER_WHITELIST)[number];
export type Sort = (typeof SORT_WHITELIST)[number];

export type TasksQuery = {
  page?: string;
  limit?: string;
  sortOrder?: SortOrder;
  sort?: Sort;
  q?: string;
  status?: TaskStatus;
  due_before?: string;
  due_after?: string;
  project_id?: number;
};

export type ResultTasksQuery = {
  page: number;
  limit: number;
  sortOrder: SortOrder;
  sort: Sort;
  q?: string;
  status?: TaskStatus;
  due_before?: string;
  due_after?: string;
  project_id?: number;
};
