import type { NewProject } from "../types/projects.js";

type Result = { valid: true; data: NewProject } | { valid: false; errors: string[] };

export const validateCreateProject = (body: unknown): Result => {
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
