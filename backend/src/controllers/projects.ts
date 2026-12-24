import type { Request, Response } from "express";
import type { ApiError } from "../types/error.js";
import type { Project, ProjectWithTasks } from "../types/projects.js";
import { parseId } from "../utils/parseId.js";
import { getProjectById, getProjects, insertProject, insertProjectWithTasks } from "../db/projects.js";
import { validateCreateProject, validateCreateProjectWithTasks } from "../validation/projects.js";

export const getAllProjects = async (req: Request, res: Response<(Project & { task_count: number })[] | ApiError>) => {
  try {
    const projects = await getProjects();
    return res.status(200).json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    return res.status(500).json({ error: "Error fetching projects" });
  }
};

export const getProject = async (
  req: Request<{ id: string }>,
  res: Response<(Project & { task_count: number }) | ApiError>,
) => {
  const projectId = parseId(req.params.id);

  if (projectId === null) {
    return res.status(400).json({ error: "Invalid project ID" });
  }

  try {
    const project = await getProjectById(projectId);
    if (project === null) {
      return res.status(404).json({ error: "Project not found" });
    }

    return res.status(200).json(project);
  } catch (error) {
    console.error("Error fetching project:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const createProject = async (req: Request, res: Response<Project | ApiError>) => {
  const result = validateCreateProject(req.body);

  if (!result.valid) {
    return res.status(400).json({ error: result.errors.join(", ") });
  }

  const data = result.data;

  try {
    const project = await insertProject({
      name: data.name,
    });

    return res.status(201).json(project);
  } catch (error) {
    console.error("Error inserting project:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const createProjectWithTasks = async (req: Request, res: Response<ProjectWithTasks | ApiError>) => {
  const result = validateCreateProjectWithTasks(req.body);

  if (!result.valid) {
    return res.status(400).json({ error: result.errors.join(", ") });
  }

  const data = result.data;

  try {
    const projectWithTasks = await insertProjectWithTasks(data);

    return res.status(201).json(projectWithTasks);
  } catch (error) {
    console.error("Error inserting project with tasks:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
