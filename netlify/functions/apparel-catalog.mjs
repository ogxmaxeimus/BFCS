import { AUDIENCES, CATEGORIES, KINDS, loadProducts, toPublic } from "../lib/apparel/catalog.mjs";
import { fail, handleError, json } from "../lib/apparel/http.mjs";
import { getSettings } from "../lib/apparel/store.mjs";

export default async (req, context) => {
  if (req.method !== "GET") return fail(405, "Method not allowed");
  try {
    const products = (await loadProducts()).filter((p) => p.active);
    const cache = { "Cache-Control": "public, max-age=60" };
    const slug = context.params?.slug;
    if (slug) {
      const product = products.find((p) => p.slug === slug);
      if (!product) return fail(404, "Product not found.");
      return json(200, { ok: true, product: toPublic(product) }, cache);
    }
    const settings = await getSettings();
    return json(200, {
      ok: true,
      audiences: AUDIENCES,
      kinds: KINDS,
      categories: CATEGORIES,
      products: products.map(toPublic),
      shipping: { flat: settings.shippingFlat, freeOver: settings.freeShippingOver },
    }, cache);
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: ["/api/apparel/products", "/api/apparel/products/:slug"] };
