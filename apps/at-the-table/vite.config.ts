import { defineConfig, type PreviewServer, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import sirv from "sirv";

// Mirror the sibling route provided by build-sites.mjs. Never let a missing
// companion fall through to this app's SPA fallback inside its own iframe.
function mountRosary(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/rosary', sirv('../rosary/dist', {
    dev: true,
    onNoMatch(_req, res) {
      res.statusCode = 404;
      res.end('Rosary companion unavailable. Build apps/rosary first.');
    },
  }));
}

export default defineConfig({ base: "./", server:{fs:{allow:[".","../rosary/src/data/prayers.ts"]}}, plugins: [react(), {
  name: 'rosary-companion',
  configureServer: mountRosary,
  configurePreviewServer: mountRosary,
}] });
