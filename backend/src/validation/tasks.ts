import type { TaskPatch, TaskStatus } from "../types/tasks.js";
import { TASK_STATUSES } from "../types/tasks.js";

type Result = { valid: true; data: TaskPatch } | { valid: false; errors: string[] };

export function validateTaskPatch(body: unknown): Result {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { valid: false, errors: ["Request body must be an object"] };
  }

  const data = body as Record<string, unknown>;
  const patch: TaskPatch = {};
  const errors: string[] = [];

  if (Object.hasOwn(data, "title")) {
    if (typeof data.title !== "string" || data.title.trim() === "") {
      errors.push("title must be a non-empty string");
    } else {
      patch.title = data.title.trim();
    }
  }

  if (Object.hasOwn(data, "description")) {
    if (data.description !== null && typeof data.description !== "string") {
      errors.push("description must be a string or null");
    } else {
      patch.description = data.description;
    }
  }

  if (Object.hasOwn(data, "status")) {
    if (!TASK_STATUSES.includes(data.status as TaskStatus)) {
      errors.push(`status must be one of: ${TASK_STATUSES.join(", ")}`);
    } else {
      patch.status = data.status as TaskStatus;
    }
  }

  if (Object.hasOwn(data, "due_date")) {
    if (data.due_date !== null && typeof data.due_date !== "string") {
      errors.push("due_date must be a date");
    } else {
      patch.due_date = data.due_date as string | null;
    }
  }

  if (Object.hasOwn(data, "project_id")) {
    if (
      data.project_id !== null &&
      (typeof data.project_id !== "number" || !Number.isSafeInteger(data.project_id) || data.project_id < 1)
    ) {
      errors.push("project_id must be a positive integer or null");
    } else {
      patch.project_id = data.project_id;
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, data: patch };
}
