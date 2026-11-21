import fs from 'node:fs';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

// Each workshop keeps its own public/ folder so it can still be built on its
// own. The root dev server exposes those assets under /<app>/... and includes
// them in the shared build.
const appPublicDirs = [
  { prefix: 'workplace-ai', dir: path.resolve(__dirname, 'workplace-ai/public') },
  { prefix: 'ai-workshop', dir: path.resolve(__dirname, 'ai-workshop/public') },
];

const mimeTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
};

function appPublicAssets(): Plugin {
  return {
    name: 'app-public-assets',
    configureServer(server) {
      // /ai-workshop and /workplace-ai should behave like /ai-workshop/.
      server.middlewares.use((req, _res, next) => {
        const url = (req.url ?? '').split('?')[0];
        const app = appPublicDirs.find((item) => url === `/${item.prefix}`);
        if (app) req.url = `/${app.prefix}/${(req.url ?? '').slice(app.prefix.length + 2)}`;
        next();
      });

      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? '').split('?')[0];
        for (const app of appPublicDirs) {
          const marker = `/${app.prefix}/`;
          if (!url.startsWith(marker)) continue;

          const relative = decodeURIComponent(url.slice(marker.length));
          const file = path.resolve(app.dir, relative);
          if (
            !file.startsWith(app.dir + path.sep) ||
            !fs.existsSync(file) ||
            !fs.statSync(file).isFile()
          ) {
            continue;
          }

          res.statusCode = 200;
          res.setHeader(
            'Content-Type',
            mimeTypes[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
          );
          res.setHeader('Cache-Control', 'no-cache');
          fs.createReadStream(file).pipe(res);
          return;
        }
        next();
      });
    },
    generateBundle() {
      for (const app of appPublicDirs) {
        if (!fs.existsSync(app.dir)) continue;
        const addFiles = (dir: string, prefix: string) => {
          for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) {
              addFiles(full, relative);
            } else if (entry.isFile()) {
              this.emitFile({
                type: 'asset',
                fileName: `${app.prefix}/${relative}`,
                source: fs.readFileSync(full),
              });
            }
          }
        };
        addFiles(app.dir, '');
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), appPublicAssets()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          landing: path.resolve(__dirname, 'index.html'),
          'workplace-ai': path.resolve(__dirname, 'workplace-ai/index.html'),
          'ai-workshop': path.resolve(__dirname, 'ai-workshop/index.html'),
        },
      },
    },
    server: {
      hmr: false,
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
