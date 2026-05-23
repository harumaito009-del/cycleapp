const crypto = require("crypto");

const STRAVA_API_BASE = "https://www.strava.com/api/v3";
const STRAVA_OAUTH_BASE = "https://www.strava.com/oauth";
const REQUIRED_ENV = ["STRAVA_CLIENT_ID", "STRAVA_CLIENT_SECRET", "STRAVA_REDIRECT_URI", "STRAVA_STATE_SECRET"];

function env(name) {
  return process.env[name] || "";
}

function missingEnv() {
  return REQUIRED_ENV.filter((name) => !env(name));
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === "object") return resolve(req.body);
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 1024 * 1024) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function base64Url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function signStatePayload(payload) {
  const encoded = base64Url(JSON.stringify(payload));
  const signature = crypto
    .createHmac("sha256", env("STRAVA_STATE_SECRET"))
    .update(encoded)
    .digest("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
  return `${encoded}.${signature}`;
}

function verifyStatePayload(state) {
  const [encoded, signature] = String(state || "").split(".");
  if (!encoded || !signature) throw new Error("Invalid OAuth state");
  const expected = crypto
    .createHmac("sha256", env("STRAVA_STATE_SECRET"))
    .update(encoded)
    .digest("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    throw new Error("Invalid OAuth state signature");
  }
  const json = Buffer.from(encoded.replaceAll("-", "+").replaceAll("_", "/"), "base64").toString("utf8");
  const payload = JSON.parse(json);
  if (!payload.createdAt || Date.now() - payload.createdAt > 10 * 60 * 1000) {
    throw new Error("OAuth state expired");
  }
  return payload;
}

async function stravaTokenRequest(params) {
  const response = await fetch(`${STRAVA_OAUTH_BASE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env("STRAVA_CLIENT_ID"),
      client_secret: env("STRAVA_CLIENT_SECRET"),
      ...params,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.message || data.error || `Strava token request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

async function stravaApiRequest(path, accessToken, options = {}) {
  const url = new URL(`${STRAVA_API_BASE}${path}`);
  Object.entries(options.query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  });
  const response = await fetch(url, {
    method: options.method || "GET",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.message || data.error || `Strava API request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    error.rateLimit = {
      limit: response.headers.get("x-ratelimit-limit"),
      usage: response.headers.get("x-ratelimit-usage"),
      readLimit: response.headers.get("x-readratelimit-limit"),
      readUsage: response.headers.get("x-readratelimit-usage"),
    };
    throw error;
  }
  return {
    data,
    rateLimit: {
      limit: response.headers.get("x-ratelimit-limit"),
      usage: response.headers.get("x-ratelimit-usage"),
      readLimit: response.headers.get("x-readratelimit-limit"),
      readUsage: response.headers.get("x-readratelimit-usage"),
    },
  };
}

function fragmentRedirect(res, returnTo, payload) {
  const target = new URL(returnTo || "/", "https://bikegarage.local");
  target.hash = `stravaAuth=${encodeURIComponent(JSON.stringify(payload))}`;
  res.statusCode = 302;
  res.setHeader("Location", target.toString().replace("https://bikegarage.local", ""));
  res.end();
}

module.exports = {
  STRAVA_OAUTH_BASE,
  env,
  missingEnv,
  sendJson,
  readBody,
  signStatePayload,
  verifyStatePayload,
  stravaTokenRequest,
  stravaApiRequest,
  fragmentRedirect,
};
