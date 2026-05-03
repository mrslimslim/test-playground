import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requestedPort = Number(process.env.PORT ?? 4173);
let activePort = requestedPort;

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".svg", "image/svg+xml; charset=utf-8"]
]);

const send = (response, statusCode, message) => {
  response.writeHead(statusCode, { "content-type": "text/plain; charset=utf-8" });
  response.end(message);
};

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
  const cleanPath = decodeURIComponent(url.pathname);
  const relativePath = cleanPath === "/" ? "index.html" : cleanPath.slice(1);
  const absolutePath = path.resolve(root, relativePath);
  const relativeFromRoot = path.relative(root, absolutePath);

  if (relativeFromRoot.startsWith("..") || path.isAbsolute(relativeFromRoot)) {
    send(response, 403, "Forbidden");
    return;
  }

  try {
    const info = await stat(absolutePath);
    if (!info.isFile()) {
      send(response, 404, "Not found");
      return;
    }

    response.writeHead(200, {
      "content-type": contentTypes.get(path.extname(absolutePath)) ?? "application/octet-stream"
    });
    createReadStream(absolutePath).pipe(response);
  } catch {
    send(response, 404, "Not found");
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE" && activePort < requestedPort + 20) {
    activePort += 1;
    server.listen(activePort);
    return;
  }

  throw error;
});

server.listen(activePort, () => {
  console.log(`Astra Showcase running at http://localhost:${activePort}`);
});
