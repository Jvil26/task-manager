import type { NewProject, Project } from "../types/projects.js";
import pool from "./pool.js";

export const insertProject = async (newProject: NewProject): Promise<Project> => {
  const result = await pool.query<Project>(
    `INSERT INTO projects (name) 
     VALUES ($1) \
     RETURNING *`,
    [newProject.name],
  );

  return result.rows[0]!;
};

export const getProjects = async (): Promise<(Project & { task_count: number })[]> => {
  const results = await pool.query<Project & { task_count: number }>(
    `SELECT p.*, COUNT(t.id) AS task_count
    FROM projects p
    LEFT JOIN tasks t ON t.project_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at DESC, p.id DESC`,
  );

  return results.rows;
};

export const getProjectById = async (id: number): Promise<(Project & { task_count: number }) | null> => {
  const results = await pool.query<Project & { task_count: number }>(
    `SELECT p.*, COUNT(t.id) AS task_count 
    FROM projects p
    LEFT JOIN tasks t ON t.project_id = p.id
    WHERE p.id = $1
    GROUP BY p.id`,
    [id],
  );

  return results.rows[0] ?? null;
};
