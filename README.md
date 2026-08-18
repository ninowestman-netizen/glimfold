# Glimfold

Glimfold is a tiny full-stack app for capturing quick thoughts ("glims") and
folding them away once you're done with them. It exists mainly as a clean,
runnable reference project with a fully configured Cloud Agent development
environment.

## Stack

- **Client** — React + TypeScript, bundled with Vite.
- **Server** — Express + TypeScript REST API with JSON-file persistence.
- **Tooling** — npm workspaces, ESLint (flat config), Vitest, TypeScript.

```
glimfold/
├── client/   # React + Vite front-end (port 5173)
├── server/   # Express REST API (port 4000)
└── package.json  # npm workspaces + top-level scripts
```

## Prerequisites

- Node.js >= 20 (the repo is developed against Node 22)
- npm >= 10

## Getting started

```bash
npm ci          # install all workspace dependencies
npm run dev     # start the API (:4000) and the client (:5173) together
```

Then open http://localhost:5173. The Vite dev server proxies `/api/*` to the
API at http://localhost:4000.

## Common commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run the server and client together (via `concurrently`). |
| `npm run dev:server` | Run only the API with hot reload (`tsx watch`). |
| `npm run dev:client` | Run only the Vite dev server. |
| `npm run build` | Type-check and build both workspaces. |
| `npm run test` | Run the server's Vitest suite. |
| `npm run lint` | Lint the whole repo with ESLint. |
| `npm run typecheck` | Type-check both workspaces without emitting. |

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health probe. |
| `GET` | `/api/glims` | List glims (newest first). |
| `POST` | `/api/glims` | Create a glim (`{ title, body? }`). |
| `PATCH` | `/api/glims/:id` | Update `title`, `body`, or `folded`. |
| `DELETE` | `/api/glims/:id` | Delete a glim. |

The API persists to `server/data/glims.json` by default (configurable via the
`GLIMFOLD_DATA_FILE` environment variable). This file is git-ignored.
