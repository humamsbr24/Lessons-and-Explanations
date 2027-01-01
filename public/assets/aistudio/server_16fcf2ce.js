import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const app = express();
app.disable('x-powered-by');

const PUBLIC_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/style.css', 'style.css'],
  ['/script.js', 'script.js'],
  ['/manifest.json', 'manifest.json'],
  ['/service-worker.js', 'service-worker.js']
]);

const PUBLIC_DIRS = ['assets', 'data', 'icons', 'modules', 'vendor'];

// Serve known root entry files explicitly (avoid exposing server/package files).
for (const [route, file] of PUBLIC_FILES.entries()) {
  app.get(route, (_req, res) => {
    if (file === 'service-worker.js' || file === 'index.html') {
      res.setHeader('Cache-Control', 'no-cache');
    }
    res.sendFile(path.join(__dirname, file));
  });
}

// Serve application static asset/module/data directories.
for (const dir of PUBLIC_DIRS) {
  app.use(`/${dir}`, express.static(path.join(__dirname, dir), {
    dotfiles: 'deny',
    fallthrough: true
  }));
}

// Fallback to index.html for extension-less GET navigation routes only.
app.use((req, res) => {
  if (req.method === 'GET' && !path.extname(req.path)) {
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  return res.status(404).type('text/plain').send('Not Found');
});

app.listen(PORT, HOST, () => {
  console.log(`ELECTROFIX running at http://${HOST}:${PORT}`);
});
