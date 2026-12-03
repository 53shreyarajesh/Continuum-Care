import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
// Plain ES module, shared with the production server (server/index.mjs).
import { handleAssistant } from './server/assistant.mjs';

/** Serves POST /api/assistant from the dev server, with env from .env.local. */
function assistantApi(env: Record<string, string>): Plugin {
  return {
    name: 'carelink-assistant-api',
    configureServer(server) {
      server.middlewares.use('/api/assistant', (req, res) => {
        handleAssistant(req, res, { ...process.env, ...env });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Load every variable (not only VITE_*) for the server-side route only.
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), assistantApi(env)],
    server: { port: 5173 },
  };
});
