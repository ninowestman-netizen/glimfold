import { describe, expect, it, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { GlimStore } from "../src/store.js";

function makeApp() {
  // In-memory store (no filePath) keeps each test isolated.
  return createApp(new GlimStore());
}

describe("glimfold API", () => {
  let app: ReturnType<typeof makeApp>;

  beforeEach(() => {
    app = makeApp();
  });

  it("reports health", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("starts empty", async () => {
    const res = await request(app).get("/api/glims");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("creates a glim", async () => {
    const res = await request(app)
      .post("/api/glims")
      .send({ title: "First glim", body: "hello world" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: "First glim",
      body: "hello world",
      folded: false,
    });
    expect(res.body.id).toBeTruthy();
  });

  it("rejects a glim without a title", async () => {
    const res = await request(app).post("/api/glims").send({ body: "no title" });
    expect(res.status).toBe(400);
  });

  it("folds and unfolds a glim", async () => {
    const created = await request(app).post("/api/glims").send({ title: "Foldable" });
    const id = created.body.id;

    const folded = await request(app).patch(`/api/glims/${id}`).send({ folded: true });
    expect(folded.status).toBe(200);
    expect(folded.body.folded).toBe(true);

    const unfolded = await request(app).patch(`/api/glims/${id}`).send({ folded: false });
    expect(unfolded.body.folded).toBe(false);
  });

  it("deletes a glim", async () => {
    const created = await request(app).post("/api/glims").send({ title: "Temporary" });
    const id = created.body.id;

    const del = await request(app).delete(`/api/glims/${id}`);
    expect(del.status).toBe(204);

    const list = await request(app).get("/api/glims");
    expect(list.body).toEqual([]);
  });

  it("returns 404 for an unknown glim", async () => {
    const res = await request(app).patch("/api/glims/does-not-exist").send({ folded: true });
    expect(res.status).toBe(404);
  });
});
