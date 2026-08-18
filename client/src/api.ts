import type { Glim } from "./types.js";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore non-JSON error bodies
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  async list(): Promise<Glim[]> {
    return handle<Glim[]>(await fetch("/api/glims"));
  },
  async create(title: string, body: string): Promise<Glim> {
    return handle<Glim>(
      await fetch("/api/glims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body }),
      }),
    );
  },
  async update(id: string, patch: Partial<Pick<Glim, "title" | "body" | "folded">>): Promise<Glim> {
    return handle<Glim>(
      await fetch(`/api/glims/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }),
    );
  },
  async remove(id: string): Promise<void> {
    return handle<void>(await fetch(`/api/glims/${id}`, { method: "DELETE" }));
  },
};
