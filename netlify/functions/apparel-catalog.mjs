import { loadProducts, publicCatalogBody, toPublic } from "../lib/apparel/catalog.mjs";
import { fail, handleError, json } from "../lib/apparel/http.mjs";
import { DEFAULT_SETTINGS, getSettings } from "../lib/apparel/store.mjs";

async function shippingFromSettings() {
  try {
    const settings = await getSettings();
    return { flat: settings.shippingFlat, freeOver: settings.freeShippingOver };
  } catch {
    return { flat: DEFAULT_SETTINGS.shippingFlat, freeOver: DEFAULT_SETTINGS.freeShippingOver };
  }
}

export default async (req, context) => {
  if (req.method !== "GET") return fail(405, "Method not allowed");
  const cache = { "Cache-Control": "public, max-age=60" };
  try {
    const products = (await loadProducts()).filter((p) => p.active);
    const shipping = await shippingFromSettings();
    const slug = context.params?.slug;
    if (slug) {
      const product = products.find((p) => p.slug === slug);
      if (!product) return fail(404, "Product not found.");
      return json(200, { ok: true, product: toPublic(product) }, cache);
    }
    const body = publicCatalogBody(shipping);
    body.products = products.map(toPublic);
    return json(200, body, cache);
  } catch (err) {
    try {
      return json(200, publicCatalogBody(await shippingFromSettings()), cache);
    } catch {
      return handleError(err);
    }
  }
};

export const config = { path: ["/api/apparel/products", "/api/apparel/products/:slug"] };
