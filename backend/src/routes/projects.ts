import express from "express";
import { createProject, getAllProjects, getProject } from "../controllers/projects.js";

const router = express.Router();

router.get("/", getAllProjects);
router.get("/:id", getProject);
router.post("/", createProject);

export { router };
