CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT Generated always as identity primary key,
    title text not null CHECK (length(trim(title)) > 0),
    description text,
    status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
    due_date date,
    created_at timestamptz not null default current_timestamp,
    updated_at timestamptz not null default current_timestamp
);

CREATE TABLE IF NOT EXISTS projects (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL UNIQUE CHECK (length(trim(name)) > 0),
    created_at timestamptz NOT NULL DEFAULT current_timestamp
);

ALTER TABLE tasks
    ADD COLUMN IF NOT EXISTS project_id BIGINT
    REFERENCES projects(id) ON DELETE SET NULL;


CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);

GRANT SELECT, INSERT ON projects TO task_app;