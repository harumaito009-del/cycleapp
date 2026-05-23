const { readBody, sendJson, stravaApiRequest } = require("./_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "method_not_allowed" });
  try {
    const body = await readBody(req);
    if (!body.access_token) return sendJson(res, 400, { error: "missing_access_token" });
    if (!body.gear_id) return sendJson(res, 400, { error: "missing_gear_id" });
    const result = await stravaApiRequest(`/gear/${encodeURIComponent(body.gear_id)}`, body.access_token);
    return sendJson(res, 200, result);
  } catch (error) {
    return sendJson(res, error.status || 500, { error: "gear_failed", message: error.message, data: error.data, rateLimit: error.rateLimit });
  }
};
