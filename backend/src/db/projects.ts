import type { NewProject, NewProjectWithTasks, Project, ProjectWithTasks } from "../types/projects.js";
import type { Task } from "../types/tasks.js";
import pool from "./pool.js";

export const insertProject = async (newProject: NewProject): Promise<Project> => {
  const result = await pool.query<Project>(
    `INSERT INTO projects (name) 
     VALUES ($1)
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

export const insertProjectWithTasks = async (projectWithTasks: NewProjectWithTasks): Promise<ProjectWithTasks> => {
  const client = await pool.connect();

  let rollbackFailed = false;

  try {
    await client.query("BEGIN");

    const projectResult = await client.query<Project>(
      `INSERT INTO projects (name) 
        VALUES ($1)
        RETURNING *`,
      [projectWithTasks.name],
    );

    const project = projectResult.rows[0]!;
    const projectId = project.id;

    const values: unknown[] = [];

    const rows = projectWithTasks.newTasks.map((task) => {
      const row = [task.title, task.description, task.status, task.due_date, projectId];

      const placeholders = row.map((value) => {
        values.push(value);
        return `$${values.length}`;
      });

      return `(${placeholders.join(", ")})`;
    });

    const tasksResult = await client.query<Task>(
      `
        INSERT INTO tasks (title, description, status, due_date, project_id)
        VALUES ${rows.join(",")}
        RETURNING *
      `,
      values,
    );

    await client.query("COMMIT");

    const tasks = tasksResult.rows.map((task) => ({ ...task, project_name: project.name }));

    return { ...project, tasks };
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      rollbackFailed = true;
      console.error("ROLLBACK failed:", rollbackError);
    }
    throw error;
  } finally {
    client.release(rollbackFailed);
  }
};
