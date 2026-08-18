import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createApp } from "./app.js";
import { GlimStore } from "./store.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 4000);
const DATA_FILE = process.env.GLIMFOLD_DATA_FILE ?? resolve(__dirname, "../data/glims.json");

const store = new GlimStore(DATA_FILE);
const app = createApp(store);

app.listen(PORT, () => {
  console.log(`glimfold-server listening on http://localhost:${PORT}`);
  console.log(`data file: ${DATA_FILE}`);
});
