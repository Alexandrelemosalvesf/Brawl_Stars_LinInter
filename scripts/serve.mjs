// Servidor estático local, sem dependências: node scripts/serve.mjs
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json; charset=utf-8' };
http.createServer(async (request, response) => {
    try {
        const url = new URL(request.url, 'http://localhost');
        const pathname = decodeURIComponent(url.pathname);
        const file = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
        if (!file.startsWith(root) || !/\.(html|css|js|png|jpg|json)$/i.test(file)) {
            response.writeHead(403); response.end('Acesso negado'); return;
        }
        const content = await fs.readFile(file);
        response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        response.end(content);
    } catch {
        response.writeHead(404); response.end('Arquivo não encontrado');
    }
}).listen(4173, '127.0.0.1', () => console.log('Prévia local: http://127.0.0.1:4173'));
