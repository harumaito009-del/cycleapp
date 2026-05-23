const { missingEnv, readBody, sendJson, stravaTokenRequest } = require("./_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "method_not_allowed" });
  const missing = missingEnv();
  if (missing.length) return sendJson(res, 500, { error: "missing_env", missing });
  try {
    const body = await readBody(req);
    if (!body.refresh_token) return sendJson(res, 400, { error: "missing_refresh_token" });
    const token = await stravaTokenRequest({ grant_type: "refresh_token", refresh_token: body.refresh_token });
    return sendJson(res, 200, token);
  } catch (error) {
    return sendJson(res, error.status || 500, { error: "refresh_failed", message: error.message, data: error.data });
  }
};
