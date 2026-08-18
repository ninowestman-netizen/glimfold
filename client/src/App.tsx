import { useEffect, useState, type FormEvent } from "react";
import { api } from "./api.js";
import type { Glim } from "./types.js";

export default function App() {
  const [glims, setGlims] = useState<Glim[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    try {
      setGlims(await api.list());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load glims");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    try {
      const created = await api.create(title, body);
      setGlims((prev) => [created, ...prev]);
      setTitle("");
      setBody("");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create glim");
    }
  }

  async function toggleFold(glim: Glim) {
    const updated = await api.update(glim.id, { folded: !glim.folded });
    setGlims((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
  }

  async function remove(id: string) {
    await api.remove(id);
    setGlims((prev) => prev.filter((g) => g.id !== id));
  }

  const folded = glims.filter((g) => g.folded).length;

  return (
    <div className="app">
      <header className="hero">
        <div className="mark">◆</div>
        <div>
          <h1>Glimfold</h1>
          <p className="tagline">Capture a quick thought, then fold it away.</p>
        </div>
      </header>

      <form className="composer" onSubmit={handleCreate}>
        <input
          className="composer__title"
          placeholder="Give your glim a title…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Glim title"
        />
        <textarea
          className="composer__body"
          placeholder="Optional details…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          aria-label="Glim body"
        />
        <button className="btn btn--primary" type="submit" disabled={!title.trim()}>
          Add glim
        </button>
      </form>

      {error && <div className="banner banner--error">{error}</div>}

      <div className="stats">
        <span>{glims.length} total</span>
        <span>{folded} folded</span>
      </div>

      {loading ? (
        <p className="empty">Loading…</p>
      ) : glims.length === 0 ? (
        <p className="empty">No glims yet — add your first one above.</p>
      ) : (
        <ul className="glims">
          {glims.map((glim) => (
            <li key={glim.id} className={`glim${glim.folded ? " glim--folded" : ""}`}>
              <div className="glim__head">
                <button
                  className="glim__toggle"
                  onClick={() => void toggleFold(glim)}
                  aria-label={glim.folded ? "Unfold glim" : "Fold glim"}
                  title={glim.folded ? "Unfold" : "Fold"}
                >
                  {glim.folded ? "▸" : "▾"}
                </button>
                <h2 className="glim__title">{glim.title}</h2>
                <button
                  className="btn btn--ghost"
                  onClick={() => void remove(glim.id)}
                  aria-label="Delete glim"
                >
                  ✕
                </button>
              </div>
              {!glim.folded && glim.body && <p className="glim__body">{glim.body}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
