const { fragmentRedirect, missingEnv, stravaTokenRequest, verifyStatePayload } = require("./_utils");

module.exports = async function handler(req, res) {
  const requestUrl = new URL(req.url, "https://bikegarage.local");
  const state = requestUrl.searchParams.get("state");
  let returnTo = "/";
  try {
    const missing = missingEnv();
    if (missing.length) throw Object.assign(new Error(`Missing environment variables: ${missing.join(", ")}`), { code: "missing_env" });
    const statePayload = verifyStatePayload(state);
    returnTo = statePayload.returnTo || "/";
    const error = requestUrl.searchParams.get("error");
    if (error) throw Object.assign(new Error(error), { code: error });
    const code = requestUrl.searchParams.get("code");
    const grantedScope = requestUrl.searchParams.get("scope") || "";
    if (!code) throw Object.assign(new Error("Missing authorization code"), { code: "missing_code" });
    const token = await stravaTokenRequest({ code, grant_type: "authorization_code" });
    return fragmentRedirect(res, returnTo, {
      ok: true,
      connection: {
        token_type: token.token_type,
        access_token: token.access_token,
        refresh_token: token.refresh_token,
        expires_at: token.expires_at,
        expires_in: token.expires_in,
        athlete: token.athlete,
        scope: token.scope || grantedScope,
        connectedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    return fragmentRedirect(res, returnTo, {
      ok: false,
      error: error.code || "oauth_error",
      message: error.message || "Strava authorization failed",
    });
  }
};
