CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT Generated always as identity primary key,
    title text not null CHECK (length(trim(title)) > 0),
    description text,
    status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
    due_date date,
    created_at timestamptz not null default current_timestamp,
    updated_at timestamptz not null default current_timestamp
)