const fs = require("fs");
const http = require("http");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.PORT || 4173);
const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};

function loadEnvFile(fileName) {
  const filePath = path.join(ROOT, fileName);
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) return;
    const key = trimmed.slice(0, eq).trim();
    const raw = trimmed.slice(eq + 1).trim();
    const value = raw.replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = value;
  });
}

function send(res, status, body, contentType = "text/plain; charset=utf-8") {
  res.writeHead(status, { "Content-Type": contentType });
  res.end(body);
}

function staticPath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const filePath = cleanPath === "/" ? path.join(ROOT, "index.html") : path.join(ROOT, cleanPath);
  const resolved = path.resolve(filePath);
  return resolved.startsWith(ROOT) ? resolved : "";
}

async function handleApi(req, res, urlPath) {
  const name = urlPath.replace(/^\/api\/strava\//, "").replace(/\/$/, "");
  const handlerPath = path.join(ROOT, "api", "strava", `${name}.js`);
  if (!fs.existsSync(handlerPath)) return send(res, 404, JSON.stringify({ error: "not_found" }), "application/json; charset=utf-8");
  delete require.cache[require.resolve(handlerPath)];
  const handler = require(handlerPath);
  req.query = Object.fromEntries(new URL(req.url, `http://127.0.0.1:${PORT}`).searchParams.entries());
  try {
    await handler(req, res);
  } catch (error) {
    if (!res.writableEnded) send(res, 500, JSON.stringify({ error: "local_api_error", message: error.message }), "application/json; charset=utf-8");
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (requestUrl.pathname.startsWith("/api/strava/")) {
    handleApi(req, res, requestUrl.pathname);
    return;
  }

  const filePath = staticPath(requestUrl.pathname);
  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    send(res, 404, "Not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    "Cache-Control": "no-store, max-age=0",
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Bike Garage local Strava server: http://127.0.0.1:${PORT}/`);
  console.log("Strava callback URL for local testing:");
  console.log(`  http://127.0.0.1:${PORT}/api/strava/callback`);
});
