// Builds the static site: a client bundle, then every route pre-rendered to dist/<route>/index.html.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");
const ssrOut = resolve(root, "dist-ssr");

await rm(dist, { recursive: true, force: true });
await build({ root, logLevel: "warn" });
await build({
  root,
  logLevel: "warn",
  publicDir: false,
  build: { ssr: "src/entry-server.tsx", outDir: ssrOut, emptyOutDir: true },
});

const template = await readFile(resolve(dist, "index.html"), "utf8");
const { render, routes } = await import(pathToFileURL(resolve(ssrOut, "entry-server.js")).href);

for (const route of routes) {
  const { head, html } = await render(route.path);
  const page = template.replace("<!--app-head-->", head).replace("<!--app-html-->", html);
  const file = resolve(dist, `.${route.path}`, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page);
}

await rm(ssrOut, { recursive: true, force: true });
console.log(`Static site built to dist: ${routes.length} pages.`);
