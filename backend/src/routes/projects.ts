import express from "express";
import { createProject, getAllProjects, getProject, createProjectWithTasks } from "../controllers/projects.js";

const router = express.Router();

router.get("/", getAllProjects);
router.get("/:id", getProject);
router.post("/", createProject);
router.post("/with-tasks", createProjectWithTasks);

export { router };
