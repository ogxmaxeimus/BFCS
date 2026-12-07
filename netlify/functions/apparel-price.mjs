import { fail, handleError, json, readJson } from "../lib/apparel/http.mjs";
import { priceCart } from "../lib/apparel/pricing.mjs";
import { stripeConfigured } from "../lib/apparel/stripe.mjs";

/** Server-side bag preview so displayed totals always match what checkout will charge. */
export default async (req) => {
  if (req.method !== "POST") return fail(405, "Method not allowed");
  try {
    const body = await readJson(req);
    const { costs, ...priced } = await priceCart(body.items, body.discountCode);
    return json(200, { ok: true, ...priced, checkoutAvailable: stripeConfigured() });
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: "/api/apparel/price" };
