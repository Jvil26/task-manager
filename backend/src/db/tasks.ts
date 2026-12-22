import pool from "./pool.js";
import type { NewTask, Task } from "../types/tasks.js";
import type { Cursor } from "../utils/cursor.js";
import { encodeCursor } from "../utils/cursor.js";
import type { ResultTasksQuery } from "../types/query.js";

export const insertTask = async (input: NewTask): Promise<Task> => {
  const result = await pool.query<Task>(
    `WITH inserted AS (
      INSERT INTO tasks (title, description, status, due_date, project_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    )
      SELECT i.*, p.name as project_name
      FROM inserted i
      LEFT JOIN projects p ON i.project_id = p.id`,
    [input.title, input.description, input.status, input.due_date, input.project_id],
  );

  return result.rows[0]!;
};

export const getTasksByPage = async (
  query: ResultTasksQuery,
): Promise<{ tasks: Task[]; page: number; total_count: number; limit: number; total_pages: number }> => {
  const { q, due_after, due_before, limit, sortOrder, page, sort, status, project_id } = query;

  const offset = (page - 1) * limit;
  const orderBy = `ORDER BY t.${sort} ${sortOrder} NULLS LAST, t.id ${sortOrder}`;
  const where: string[] = [];
  const values = [];

  if (q !== undefined) {
    values.push(`%${q}%`);
    where.push(`t.title ILIKE $${values.length}`);
  }

  if (due_after !== undefined) {
    values.push(due_after);
    where.push(`t.due_date > $${values.length}`);
  }

  if (due_before !== undefined) {
    values.push(due_before);
    where.push(`t.due_date < $${values.length}`);
  }

  if (status !== undefined) {
    values.push(status);
    where.push(`t.status = $${values.length}`);
  }

  if (project_id !== undefined) {
    values.push(project_id);
    where.push(`t.project_id = $${values.length}`);
  }

  const limitBy = `$${values.length + 1}`;
  const offsetBy = `$${values.length + 2}`;

  const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

  const results = await Promise.all([
    pool.query<Task>(
      `SELECT t.*, p.name as project_name 
      FROM tasks t
      LEFT JOIN projects p ON t.project_id = p.id 
      ${whereClause} ${orderBy} LIMIT ${limitBy} OFFSET ${offsetBy}`,
      [...values, limit, offset],
    ),
    pool.query(`SELECT COUNT(*) as count FROM tasks t ${whereClause}`, values),
  ]);

  const totalCount = Number(results[1].rows[0].count);

  return {
    tasks: results[0].rows,
    page,
    total_count: totalCount,
    limit,
    total_pages: Math.ceil(totalCount / limit),
  };
};

export const getTasksByCursor = async (
  cursor: Cursor | null,
  limit: number,
): Promise<{ tasks: Task[]; nextCursor: string | null }> => {
  const params: unknown[] = [];
  let where = "";

  if (cursor) {
    params.push(cursor.createdAt, cursor.id);
    where = `WHERE (t.created_at, t.id) < ($1::timestamptz, $2)`;
  }

  params.push(limit + 1);
  const results = await pool.query<Task & { created_at_text: string }>(
    `SELECT t.*, p.name as project_name, t.created_at::text AS created_at_text 
    FROM tasks t 
    LEFT JOIN projects p ON t.project_id = p.id
    ${where} 
    ORDER BY t.created_at DESC, t.id DESC 
    LIMIT $${params.length}`,
    params,
  );

  const hasMore = results.rows.length > limit;
  const items = results.rows.slice(0, limit);
  const last = items[items.length - 1];
  const tasks: Task[] = items.map(({ created_at_text: _unused, ...task }) => task);

  return {
    tasks,
    nextCursor: hasMore && last ? encodeCursor({ createdAt: last.created_at_text, id: last.id }) : null,
  };
};

export const getTaskById = async (id: number): Promise<Task | null> => {
  const result = await pool.query<Task>(
    `SELECT t.*, p.name as project_name
    FROM tasks t
    LEFT JOIN projects p ON t.project_id = p.id 
    WHERE t.id=$1`,
    [id],
  );

  return result.rows[0] || null;
};

export const deleteTaskById = async (id: number): Promise<boolean> => {
  const result = await pool.query(`DELETE FROM tasks WHERE id = $1`, [id]);

  if (result.rowCount === 0) {
    return false; // Task not found
  }

  return true; // Task deleted successfully
};

const UPDATE_TASK_FIELDS = ["title", "description", "status", "due_date", "project_id"] as const;

export const updateTaskById = async (id: number, updates: Partial<NewTask>): Promise<Task | null> => {
  const fields: string[] = [];
  const values: unknown[] = [];
  const sets: string[] = [];

  for (const column of UPDATE_TASK_FIELDS) {
    if (Object.hasOwn(updates, column)) {
      fields.push(column);
      sets.push(`${column} = $${sets.length + 1}`);
      values.push(updates[column]);
    }
  }
  sets.push(`updated_at = NOW()`);
  values.push(id);

  if (fields.length === 0) {
    throw new Error("No valid fields provided for update");
  }

  const setsClause = sets.join(", ");

  const result = await pool.query<Task>(
    `WITH updated AS (
      UPDATE tasks 
      SET ${setsClause} 
      WHERE id = $${fields.length + 1} 
      RETURNING *
     )
     SELECT u.*, p.name as project_name 
     FROM updated u
     LEFT JOIN projects p ON u.project_id = p.id`,
    values,
  );

  return result.rows[0] || null;
};
