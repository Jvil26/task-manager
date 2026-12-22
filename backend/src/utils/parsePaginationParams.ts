import {
  type QueryKey,
  type ResultTasksQuery,
  type Sort,
  type SortOrder,
  QUERY_KEYS,
  SORT_ORDER_WHITELIST,
  SORT_WHITELIST,
} from "../types/query.js";
import { TASK_STATUSES, type TaskStatus } from "../types/tasks.js";
import { parseId } from "./parseId.js";

const MAX_LIMIT = 100;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type Result = { valid: true; query: ResultTasksQuery } | { valid: false; error: string };

const parseNumberParam = (param: string | undefined, defaultValue: number): number | null => {
  if (param === undefined) {
    return defaultValue;
  }

  if (!/^\d+$/.test(param)) {
    return null;
  }

  const num = Number(param);
  if (!Number.isSafeInteger(num) || num < 1) {
    return null;
  }

  return num;
};

const isValidDate = (v: string): boolean => {
  if (!DATE_RE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

const isSort = (sort: string): sort is Sort => {
  return SORT_WHITELIST.some((s) => s === sort);
};

const isSortOrder = (sortOrder: string): sortOrder is SortOrder => {
  return SORT_ORDER_WHITELIST.some((s) => s === sortOrder);
};

const isStatus = (status: string): status is TaskStatus => {
  return TASK_STATUSES.some((s) => s === status);
};

export const parsePaginationParams = (query: Record<string, unknown>): Result => {
  const raw: Partial<Record<QueryKey, string>> = {};

  for (const key of Object.keys(query)) {
    if (!QUERY_KEYS.some((k) => k === key)) {
      return { valid: false, error: `Unknown query parameter: ${key}` };
    }
  }

  for (const key of QUERY_KEYS) {
    const val = query[key];

    if (val === undefined) continue;

    if (typeof val !== "string") {
      return { valid: false, error: `${key} must be a string value` };
    }

    if (val.trim() === "") {
      return { valid: false, error: `${key} must not be empty` };
    }

    raw[key] = val;
  }

  const { q, due_after, due_before, limit, sortOrder, page, sort, status, project_id } = raw;

  const parsedPage = parseNumberParam(page, 1);
  const parsedLimit = parseNumberParam(limit, 10);

  if (parsedPage == null) {
    return { valid: false, error: "Invalid page parameter" };
  }

  if (parsedLimit == null) {
    return { valid: false, error: "Invalid limit parameter" };
  }

  if (parsedLimit > MAX_LIMIT) {
    return { valid: false, error: `Limit query parameter cannot exceed ${MAX_LIMIT}` };
  }

  const resultsQuery: ResultTasksQuery = {
    page: parsedPage,
    limit: parsedLimit,
    sort: "created_at",
    sortOrder: "desc",
  };

  if (q !== undefined) {
    resultsQuery.q = q;
  }

  if (due_after !== undefined) {
    if (!isValidDate(due_after)) {
      return { valid: false, error: "Invalid due_after parameter" };
    }

    resultsQuery.due_after = due_after;
  }

  if (due_before !== undefined) {
    if (!isValidDate(due_before)) {
      return { valid: false, error: "Invalid due_before parameter" };
    }

    resultsQuery.due_before = due_before;
  }

  if (sortOrder !== undefined) {
    if (!isSortOrder(sortOrder)) {
      return { valid: false, error: "Invalid sort order parameter" };
    }

    resultsQuery.sortOrder = sortOrder;
  }

  if (status !== undefined) {
    if (!isStatus(status)) {
      return { valid: false, error: "Invalid status parameter" };
    }

    resultsQuery.status = status;
  }

  if (sort !== undefined) {
    if (!isSort(sort)) {
      return { valid: false, error: "Invalid sort parameter" };
    }

    resultsQuery.sort = sort;
  }

  if (project_id !== undefined) {
    const parsedProjectId = parseId(project_id);

    if (parsedProjectId == null) {
      return { valid: false, error: "Invalid project id" };
    }

    resultsQuery.project_id = parsedProjectId;
  }

  return { valid: true, query: resultsQuery };
};
