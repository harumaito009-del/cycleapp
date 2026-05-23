const { readBody, sendJson, stravaApiRequest } = require("./_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "method_not_allowed" });
  try {
    const body = await readBody(req);
    if (!body.access_token) return sendJson(res, 400, { error: "missing_access_token" });
    const result = await stravaApiRequest("/athlete/activities", body.access_token, {
      query: {
        after: body.after,
        before: body.before,
        page: body.page || 1,
        per_page: Math.min(100, Number(body.per_page || 30)),
      },
    });
    return sendJson(res, 200, result);
  } catch (error) {
    return sendJson(res, error.status || 500, { error: "activities_failed", message: error.message, data: error.data, rateLimit: error.rateLimit });
  }
};
