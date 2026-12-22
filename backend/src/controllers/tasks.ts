import type { Request, Response } from "express";
import {
  deleteTaskById,
  getTaskById,
  getTasksByCursor,
  getTasksByPage,
  insertTask,
  updateTaskById,
} from "../db/tasks.js";
import { DEFAULT_STATUS, type Task } from "../types/tasks.js";
import type { ApiError } from "../types/error.js";
import { validateTaskPatch } from "../validation/tasks.js";
import { parseId } from "../utils/parseId.js";
import { parsePaginationParams } from "../utils/parsePaginationParams.js";
import { decodeCursor, parseCursorParams } from "../utils/cursor.js";
import type { TasksQuery } from "../types/query.js";

export const createTask = async (req: Request, res: Response<Task | ApiError>) => {
  const result = validateTaskPatch(req.body ?? {});

  if (!result.valid) {
    return res.status(400).json({ error: result.errors.join(", ") });
  }

  const data = result.data;

  if (data.title === undefined) {
    return res.status(400).json({ error: "title is required" });
  }

  try {
    const task = await insertTask({
      title: data.title,
      description: data.description ?? null,
      status: data.status ?? DEFAULT_STATUS,
      due_date: data.due_date ?? null,
      project_id: data.project_id ?? null,
    });

    return res.status(201).json(task);
  } catch (error) {
    console.error("Error inserting task:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getTasksByPagination = async (
  req: Request<{}, {}, TasksQuery>,
  res: Response<{ tasks: Task[]; page: number; total_count: number; limit: number; total_pages: number } | ApiError>,
) => {
  const result = parsePaginationParams(req.query);

  if (!result.valid) {
    return res.status(400).json({ error: result.error });
  }

  try {
    const tasksResult = await getTasksByPage(result.query);
    return res.status(200).json(tasksResult);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getTasksByCursorPagination = async (
  req: Request<{}, {}, { cursor?: unknown; limit?: unknown }>,
  res: Response<{ tasks: Task[]; nextCursor: string | null } | ApiError>,
) => {
  const result = parseCursorParams(req.query);

  if (!result.valid) {
    return res.status(400).json({ error: result.error });
  }

  try {
    const { tasks, nextCursor } = await getTasksByCursor(result.cursor, result.limit);
    return res.status(200).json({ tasks, nextCursor });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getTask = async (req: Request<{ id: string }>, res: Response<Task | ApiError>) => {
  const taskId = parseId(req.params.id);

  if (taskId === null) {
    return res.status(400).json({ error: "Invalid task Id" });
  }

  try {
    const task = await getTaskById(taskId);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    return res.status(200).json(task);
  } catch (error) {
    console.error("Error fetching task:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteTask = async (req: Request<{ id: string }>, res: Response<ApiError>) => {
  const taskId = parseId(req.params.id);

  if (taskId === null) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  try {
    const result = await deleteTaskById(taskId);
    if (!result) {
      return res.status(404).json({ error: "Task not found" });
    }
    return res.status(204).send();
  } catch (error) {
    console.error("Error deleting task:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const updateTask = async (req: Request<{ id: string }>, res: Response<Task | ApiError>) => {
  const taskId = parseId(req.params.id);

  if (taskId === null) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  const result = validateTaskPatch(req.body);

  if (!result.valid) {
    return res.status(400).json({ error: result.errors.join(", ") });
  }

  const updates = result.data;

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: "No valid fields provided for update" });
  }

  try {
    const task = await updateTaskById(taskId, updates);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    return res.status(200).json(task);
  } catch (error) {
    console.error("Error updating task:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
