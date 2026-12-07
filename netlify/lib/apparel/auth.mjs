import { COOKIE_NAME, getAuthConfig, parseCookies, verifySessionToken } from "../../functions/_session.mjs";
import { HttpError } from "./http.mjs";

/** Same studio session as /ownership; the configured studio email is the only admin. */
export function requireAdmin(req) {
  const { secret, email } = getAuthConfig();
  if (!secret || !email) throw new HttpError(503, "Admin auth is not configured.");
  const cookies = parseCookies(req.headers.get("cookie") || "");
  const session = verifySessionToken(cookies[COOKIE_NAME], secret);
  if (!session || session.email !== email) throw new HttpError(401, "Authentication required.");

  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (!origin || !host || new URL(origin).host !== host) {
      throw new HttpError(403, "Cross-origin request rejected.");
    }
  }
  return session;
}
