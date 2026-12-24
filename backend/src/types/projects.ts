import type { NewTask, Task } from "./tasks.js";

export interface Project {
  id: number;
  name: string;
  created_at: string;
}

export interface NewProject {
  name: string;
}

export interface NewProjectWithTasks extends NewProject {
  newTasks: Omit<NewTask, "project_id">[];
}

export interface ProjectWithTasks extends Project {
  tasks: Task[];
}
