import { getStore } from "@netlify/blobs";

/**
 * Key layout in the "apparel" store:
 *   products/<id>   public product record
 *   supplier/<id>   private supplier mapping + costs (admin only)
 *   orders/<id>     orders (include a private cost snapshot)
 *   quotes/<id>     custom quote requests
 *   discounts/<CODE>
 *   settings/store
 *   events/<stripeEventId>        processed webhook markers
 *   locks/fulfill/<orderId>       one-shot fulfillment lock
 * Binary files live in "apparel-media" (public product photos) and
 * "apparel-artwork" (private customer uploads).
 */
export const data = () => getStore({ name: "apparel", consistency: "strong" });
export const media = () => getStore({ name: "apparel-media" });
export const artwork = () => getStore({ name: "apparel-artwork", consistency: "strong" });

export async function listJSON(prefix) {
  const store = data();
  const { blobs } = await store.list({ prefix });
  const items = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
  return items.filter(Boolean);
}

export const getJSON = (key) => data().get(key, { type: "json" });
export const setJSON = (key, value, opts) => data().setJSON(key, value, opts);
export const del = (key) => data().delete(key);

export const DEFAULT_SETTINGS = {
  shippingFlat: 800,
  freeShippingOver: 15000,
  shippingCountries: ["US"],
};

export async function getSettings() {
  try {
    const saved = await getJSON("settings/store");
    return { ...DEFAULT_SETTINGS, ...(saved || {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}
