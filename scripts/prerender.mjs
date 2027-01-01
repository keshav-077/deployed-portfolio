// Runs after `vite build`: renders the home page to HTML and puts it in dist/index.html, so the
// words, links and pictures are there before (or without) JavaScript. Unknown routes are answered
// by dist/app.html, the empty shell, so a wrong address never flashes the home page.
import { copyFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const outDir = path.join(root, "node_modules", ".cache", "prerender");

await build({
  root,
  logLevel: "warn",
  build: { ssr: "src/entry-server.tsx", outDir, emptyOutDir: true, copyPublicDir: false, rollupOptions: { output: { entryFileNames: "entry-server.mjs" } } },
  // The same copies the browser gets: two versions of lucide-react are installed and draw icons differently.
  ssr: { noExternal: [/^@astryxdesign\//, "lucide-react", "framer-motion"] },
});

const { render } = await import(pathToFileURL(path.join(outDir, "entry-server.mjs")).href);
const html = await render("/");
if (!html.includes('id="contact"')) throw new Error("Prerender is missing the last section; dist/index.html was left as built.");

const page = path.join(dist, "index.html");
copyFileSync(page, path.join(dist, "app.html"));
const shell = readFileSync(page, "utf8");
if (!shell.includes('<div id="root"></div>')) throw new Error("dist/index.html has no empty #root to fill.");
writeFileSync(page, shell.replace('<div id="root"></div>', () => `<div id="root">${html}</div>`));
rmSync(outDir, { recursive: true, force: true });
console.log(`prerendered / (${Math.round(html.length / 1024)} KB of HTML)`);
process.exit(0);
