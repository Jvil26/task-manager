import type { NewProject, NewProjectWithTasks } from "../types/projects.js";
import { DEFAULT_STATUS, type NewTask } from "../types/tasks.js";
import { validateTaskPatch } from "./tasks.js";

type NewProjectResult = { valid: true; data: NewProject } | { valid: false; errors: string[] };

type NewProjectWithTasksResult = { valid: true; data: NewProjectWithTasks } | { valid: false; errors: string[] };

export const validateCreateProject = (body: unknown): NewProjectResult => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { valid: false, errors: ["Request body must be an object"] };
  }

  const errors: string[] = [];
  const data = body as Record<string, unknown>;

  const name = data.name;

  if (typeof name !== "string" || name.trim() === "") {
    errors.push("name is required and must be a non-empty string");
    return { valid: false, errors };
  }

  const newProject: NewProject = { name: name.trim() };

  return { valid: true, data: newProject };
};

const MIN_STARTER_TASKS = 1;
const MAX_STARTER_TASKS = 50;

export const validateCreateProjectWithTasks = (body: unknown): NewProjectWithTasksResult => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { valid: false, errors: ["Request body must be an object"] };
  }

  const errors: string[] = [];
  const data = body as Record<string, unknown>;

  const projectName = data.name;

  if (typeof projectName !== "string" || projectName.trim() === "") {
    errors.push("Project name is required and must be a non-empty string");
    return { valid: false, errors };
  }

  const tasks = data.tasks;

  if (!Array.isArray(tasks)) {
    errors.push("tasks must be an array");
    return { valid: false, errors };
  }

  if (tasks.length < MIN_STARTER_TASKS || tasks.length > MAX_STARTER_TASKS) {
    errors.push(`tasks must contain ${MIN_STARTER_TASKS} to ${MAX_STARTER_TASKS} items`);
    return { valid: false, errors };
  }

  const resultTasks: Omit<NewTask, "project_id">[] = [];

  for (let i = 0; i < tasks.length; i++) {
    const result = validateTaskPatch(tasks[i]);

    if (!result.valid) {
      errors.push(`tasks[${i}]: ${result.errors.join(", ")}`);
      return { valid: false, errors };
    }

    const resultData = result.data;

    if (resultData.title === undefined) {
      errors.push(`task[${i}]: title is required`);
      return { valid: false, errors };
    }

    resultTasks.push({
      title: resultData.title,
      description: resultData.description ?? null,
      status: resultData.status ?? DEFAULT_STATUS,
      due_date: resultData.due_date ?? null,
    });
  }

  const result = { name: projectName.trim(), newTasks: resultTasks };

  return { valid: true, data: result };
};
