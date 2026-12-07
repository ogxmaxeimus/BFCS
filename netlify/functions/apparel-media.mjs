import { fail } from "../lib/apparel/http.mjs";
import { media } from "../lib/apparel/store.mjs";

/** Public product photography uploaded from the admin dashboard. */
export default async (req, context) => {
  if (req.method !== "GET") return fail(405, "Method not allowed");
  const key = context.params?.key || "";
  if (!/^[a-z0-9-]+\.(jpg|png|webp)$/.test(key)) return fail(404, "Not found.");
  const entry = await media().getWithMetadata(key, { type: "arrayBuffer" });
  if (!entry) return fail(404, "Not found.");
  return new Response(entry.data, {
    headers: {
      "Content-Type": entry.metadata?.contentType || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
};

export const config = { path: "/api/apparel/media/:key" };
