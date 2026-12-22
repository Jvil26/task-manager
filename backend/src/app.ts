import express from "express";
import pool from "./db/pool.js";
import { router as tasksRouter } from "./routes/tasks.js";
import { router as projectsRouter } from "./routes/projects.js";

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  return res.status(200).json({ status: "OK" });
});

app.get("/health/db", async (req, res) => {
  try {
    await pool.query("SELECT version()");
    return res.status(200).json({ status: "Database connection successful" });
  } catch (error) {
    console.error("Database connection error:", error);
    return res.status(503).json({ status: "Database connection error" });
  }
});

app.use("/tasks", tasksRouter);
app.use("/projects", projectsRouter);

export default app;
