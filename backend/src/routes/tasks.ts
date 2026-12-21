import express from "express";
import {
  getTasksByCursorPagination,
  getTasksByPagination,
  createTask,
  deleteTask,
  updateTask,
  getTask,
} from "../controllers/tasks.js";

const router = express.Router();

router.get("/", getTasksByPagination);
router.get("/:id", getTask);
router.post("/", createTask);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);

export { router };
