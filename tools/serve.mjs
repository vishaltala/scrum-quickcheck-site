// Small local web server without dependencies. Start: node tools/serve.mjs
// Supports range requests, which browsers need to jump within a video.
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const port = Number(process.env.PORT) || 5510;
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".mp4": "video/mp4" };

createServer(async (req, res) => {
    try {
        let path = normalize(decodeURIComponent(new URL(req.url, "http://localhost").pathname));
        if (path.endsWith(sep)) path += "index.html";
        const file = join(root, path);
        const type = types[extname(file)];
        if (!file.startsWith(root) || !type || path.split(sep).some(part => part.startsWith("."))) throw new Error("not served");
        const { size } = await stat(file);
        const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
        const from = range ? Number(range[1]) : 0;
        const to = range && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
        if (from > to) { res.writeHead(416, { "Content-Range": `bytes */${size}` }).end(); return; }
        res.writeHead(range ? 206 : 200, {
            "Content-Type": type, "Content-Length": to - from + 1, "Accept-Ranges": "bytes", "Cache-Control": "no-cache",
            ...(range && { "Content-Range": `bytes ${from}-${to}/${size}` })
        });
        if (req.method === "HEAD") { res.end(); return; }
        createReadStream(file, { start: from, end: to }).on("error", () => res.destroy()).pipe(res);
    } catch {
        res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
    }
}).listen(port, "127.0.0.1", () => console.log(`Scrum QuickCheck: http://localhost:${port}`));
