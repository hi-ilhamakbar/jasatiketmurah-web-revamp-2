import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Static multi-page output: scripts/build.mjs builds this client bundle, then an
// SSR bundle, and pre-renders every route to dist/<route>/index.html so the
// existing URLs, .htaccess and the cPanel copy step keep working unchanged.
export default defineConfig({
  // No LightningCSS pass over the CSS: it drops some legacy `!important` rules that a
  // later same-selector rule follows (e.g. the 12-column booking grid), which changes the layout.
  plugins: [react(), tailwindcss({ optimize: false })],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  build: {
    outDir: "dist",
    assetsDir: "static",
    emptyOutDir: true,
    // One stylesheet in the page head, so lazily loaded pages never paint unstyled.
    cssCodeSplit: false,
    cssMinify: false,
  },
});
