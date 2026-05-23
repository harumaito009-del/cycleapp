const { readBody, sendJson } = require("./_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "method_not_allowed" });
  try {
    const body = await readBody(req);
    if (!body.access_token) return sendJson(res, 400, { error: "missing_access_token" });
    const response = await fetch("https://www.strava.com/oauth/deauthorize", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ access_token: body.access_token }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return sendJson(res, response.status, { error: "deauthorize_failed", data });
    return sendJson(res, 200, { data });
  } catch (error) {
    return sendJson(res, error.status || 500, { error: "deauthorize_failed", message: error.message, data: error.data });
  }
};
