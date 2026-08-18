import cors from "cors";
import express, { type Express } from "express";
import { GlimStore } from "./store.js";

export function createApp(store: GlimStore): Express {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "glimfold-server" });
  });

  app.get("/api/glims", async (_req, res) => {
    const glims = await store.list();
    res.json(glims);
  });

  app.post("/api/glims", async (req, res) => {
    const { title, body } = req.body ?? {};
    if (typeof title !== "string" || title.trim().length === 0) {
      res.status(400).json({ error: "`title` is required" });
      return;
    }
    if (body !== undefined && typeof body !== "string") {
      res.status(400).json({ error: "`body` must be a string" });
      return;
    }
    const glim = await store.create({ title, body });
    res.status(201).json(glim);
  });

  app.patch("/api/glims/:id", async (req, res) => {
    const { title, body, folded } = req.body ?? {};
    if (title !== undefined && typeof title !== "string") {
      res.status(400).json({ error: "`title` must be a string" });
      return;
    }
    if (body !== undefined && typeof body !== "string") {
      res.status(400).json({ error: "`body` must be a string" });
      return;
    }
    if (folded !== undefined && typeof folded !== "boolean") {
      res.status(400).json({ error: "`folded` must be a boolean" });
      return;
    }
    const updated = await store.update(req.params.id, { title, body, folded });
    if (!updated) {
      res.status(404).json({ error: "glim not found" });
      return;
    }
    res.json(updated);
  });

  app.delete("/api/glims/:id", async (req, res) => {
    const removed = await store.remove(req.params.id);
    if (!removed) {
      res.status(404).json({ error: "glim not found" });
      return;
    }
    res.status(204).end();
  });

  return app;
}
