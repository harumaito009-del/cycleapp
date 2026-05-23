const { STRAVA_OAUTH_BASE, env, missingEnv, sendJson, signStatePayload } = require("./_utils");

module.exports = async function handler(req, res) {
  const missing = missingEnv();
  if (missing.length) return sendJson(res, 500, { error: "missing_env", missing });

  const requestUrl = new URL(req.url, "https://bikegarage.local");
  const returnTo = requestUrl.searchParams.get("return_to") || env("STRAVA_APP_RETURN_TO") || "/";
  const state = signStatePayload({ createdAt: Date.now(), returnTo });
  const url = new URL(`${STRAVA_OAUTH_BASE}/authorize`);
  url.searchParams.set("client_id", env("STRAVA_CLIENT_ID"));
  url.searchParams.set("redirect_uri", env("STRAVA_REDIRECT_URI"));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("approval_prompt", "auto");
  url.searchParams.set("scope", "activity:read");
  url.searchParams.set("state", state);

  return sendJson(res, 200, { authUrl: url.toString() });
};
