import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { CreateGlimInput, Glim, UpdateGlimInput } from "./types.js";

/**
 * A tiny persistence layer for glims. When `filePath` is provided the data is
 * durably persisted to a JSON file; otherwise the store keeps everything in
 * memory (used by tests to stay isolated and side-effect free).
 */
export class GlimStore {
  private glims: Glim[] = [];
  private readonly filePath?: string;
  private loaded = false;

  constructor(filePath?: string) {
    this.filePath = filePath;
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    if (this.filePath) {
      try {
        const raw = await readFile(this.filePath, "utf8");
        this.glims = JSON.parse(raw) as Glim[];
      } catch {
        // Missing or unreadable file simply means an empty store.
        this.glims = [];
      }
    }
    this.loaded = true;
  }

  private async persist(): Promise<void> {
    if (!this.filePath) return;
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(this.glims, null, 2), "utf8");
  }

  async list(): Promise<Glim[]> {
    await this.ensureLoaded();
    return [...this.glims].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async get(id: string): Promise<Glim | undefined> {
    await this.ensureLoaded();
    return this.glims.find((g) => g.id === id);
  }

  async create(input: CreateGlimInput): Promise<Glim> {
    await this.ensureLoaded();
    const now = new Date().toISOString();
    const glim: Glim = {
      id: randomUUID(),
      title: input.title.trim(),
      body: (input.body ?? "").trim(),
      folded: false,
      createdAt: now,
      updatedAt: now,
    };
    this.glims.push(glim);
    await this.persist();
    return glim;
  }

  async update(id: string, patch: UpdateGlimInput): Promise<Glim | undefined> {
    await this.ensureLoaded();
    const glim = this.glims.find((g) => g.id === id);
    if (!glim) return undefined;
    if (patch.title !== undefined) glim.title = patch.title.trim();
    if (patch.body !== undefined) glim.body = patch.body.trim();
    if (patch.folded !== undefined) glim.folded = patch.folded;
    glim.updatedAt = new Date().toISOString();
    await this.persist();
    return glim;
  }

  async remove(id: string): Promise<boolean> {
    await this.ensureLoaded();
    const before = this.glims.length;
    this.glims = this.glims.filter((g) => g.id !== id);
    const removed = this.glims.length !== before;
    if (removed) await this.persist();
    return removed;
  }
}
