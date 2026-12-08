import { getJSON, listJSON } from "./store.mjs";
import { SEED_ROWS } from "./seed-data.mjs";

export const AUDIENCES = [
  { id: "men", name: "Men" },
  { id: "women", name: "Women" },
  { id: "unisex", name: "Unisex" },
  { id: "kids", name: "Kids" },
];
export const KINDS = [
  { id: "top", name: "Tops" },
  { id: "bottom", name: "Bottoms" },
];
export const CATEGORIES = [
  { id: "sweatshirts", name: "Sweatshirts" },
  { id: "hoodies", name: "Hoodies" },
  { id: "long-sleeve", name: "Long Sleeves" },
  { id: "sweatpants", name: "Sweatpants" },
  { id: "custom", name: "Custom Apparel" },
];
export const AUDIENCE_IDS = AUDIENCES.map((a) => a.id);
export const KIND_IDS = KINDS.map((k) => k.id);
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
export const PLACEMENTS = ["front", "back", "left-sleeve", "right-sleeve"];
export const SILHOUETTES = ["longsleeve", "crew", "hoodie", "pants"];

function guide(unit, columns, rows, sizes) {
  const picked = {};
  for (const size of sizes) if (rows[size]) picked[size] = rows[size];
  return { unit, columns, rows: picked };
}

const teeRows = { XS: [16.5, 27], S: [18, 28], M: [20, 29], L: [22, 30], XL: [24, 31], "2XL": [26, 32], "3XL": [28, 33], "4XL": [30, 34] };
const fleeceRows = {
  XS: [19, 26, 32], S: [20, 27, 33], M: [22, 28, 34], L: [24, 29, 35], XL: [26, 30, 36], "2XL": [28, 31, 37], "3XL": [30, 32, 37.5],
  4: [16, 24, 28], 6: [17, 25, 29], 8: [18, 26, 30], 10: [19, 27, 31], 12: [20, 28, 32],
};
const pantRows = {
  XS: [13, 28], S: [14, 29], M: [15.5, 30], L: [17, 30.5], XL: [18.5, 31], "2XL": [20, 31.5], "3XL": [22, 32], "4XL": [24, 33],
  28: [14, 7], 29: [14.5, 7], 30: [15, 7.5], 31: [15.5, 7.5], 32: [16, 8], 33: [16.5, 8], 34: [17, 8],
};
const kidsRows = {
  110: ["43 in / 110 cm", "3–4 yrs"],
  120: ["47 in / 120 cm", "4–5 yrs"],
  130: ["51 in / 130 cm", "5–6 yrs"],
  140: ["55 in / 140 cm", "7–8 yrs"],
  150: ["59 in / 150 cm", "9–10 yrs"],
  160: ["63 in / 160 cm", "11–12 yrs"],
  170: ["67 in / 170 cm", "13–14 yrs"],
  180: ["71 in / 180 cm", "15–16 yrs"],
};

export const SEASONAL_CATEGORY_IDS = ["sweatshirts", "hoodies", "long-sleeve", "sweatpants"];
export const MAX_PER_CATEGORY = 20;
const SILHOUETTE_BY_CATEGORY = { sweatshirts: "crew", hoodies: "hoodie", "long-sleeve": "longsleeve", sweatpants: "pants" };

function sizeGuideFor(row) {
  if (row.audience === "kids") return guide("in", ["Height", "Approx. age"], kidsRows, row.sizes);
  if (row.category === "sweatpants") return guide("in", ["Waist (flat)", "Inseam"], pantRows, row.sizes);
  if (row.category === "long-sleeve") return guide("in", ["Chest width", "Body length"], teeRows, row.sizes);
  return guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, row.sizes);
}

/**
 * Top seasonal bestsellers per audience and category, ranked 1..20 by the
 * partner's most-popular order. Men and Women are topped up with unisex-fit
 * blanks; a blank may repeat across audiences under different product ids and
 * shares one photo. Supplier codes and titles stay on the private record.
 * Laid-flat measurements are typical for each cut; replace them in admin with
 * the official size guide before taking bulk orders.
 */
export const SEED = SEED_ROWS.map((row) => ({
  product: {
    active: true, customizable: true, placeholder: false, sortOrder: 0,
    id: row.id, slug: row.id, name: row.name,
    audience: row.audience, kind: row.category === "sweatpants" ? "bottom" : "top", category: row.category,
    silhouette: SILHOUETTE_BY_CATEGORY[row.category],
    price: row.price, sizeUpcharges: row.sizeUpcharges,
    tagline: row.tagline, description: row.description,
    colors: row.colors, sizes: row.sizes, sizeGuide: sizeGuideFor(row), specs: row.specs,
    care: "Machine wash cold, inside out. Tumble dry low.",
    placements: row.category === "sweatpants" || row.audience === "kids" ? ["front", "back"] : ["front", "back", "left-sleeve", "right-sleeve"],
    images: [row.image], featured: true, featuredRank: row.rank,
  },
  supplier: { supplierName: "", variantSkus: {}, printCost: 0, notes: "Official blank title withheld from storefront.", ...row.supplier },
}));

export const RETIRED_PRODUCT_IDS = ["essential-tee"];

const PUBLIC_FIELDS = [
  "id", "slug", "name", "audience", "kind", "category", "silhouette", "tagline", "description", "price", "sizeUpcharges",
  "colors", "sizes", "sizeGuide", "specs", "care", "images", "placements", "featured", "featuredRank", "customizable",
  "placeholder", "sortOrder",
];

const PUBLIC_FORBIDDEN = [
  "tapstitch", "kb0005", "kk0001", "kk0002", "kk0003", "kk0004", "kt0001", "kt0004", "kt0005", "kt0007", "kt0009",
  "kw0001", "kw0002", "mb0028", "mt0066", "r00131", "r00155", "r00201", "r00286", "r00355", "r00357", "r00368",
  "rk0001", "rk0011", "rk0033", "rk0044", "rk0049", "rt0061", "rt0063", "rt0076", "rt0081", "rt0086", "ru0001",
  "ru0077", "ru0118", "rw0041", "rw0046", "ub0031", "ub0044", "ub0051", "ub0052", "ub0053", "ub0069", "ub0071",
  "ub0076", "ub0084", "ub0085", "ub0089", "ub0096", "ut0032", "ut0044", "ut0190", "ut0306", "ut0316", "wb0133",
  "wb0134", "wb0141", "wk0009", "wk0010", "wt0211", "wt0226", "wt0326", "wt0345", "ww0004", "ww0021", "essential",
  "snow wash", "fleeced", "oversize fleeced", "hugepod", "bluetale", "files.", "x-oss-process", "quick-dry",
  "jogged sweatpants", "yoga sweatshirt", "performance pullover", "p001-v", "c001-v", "o001-v",
  ...SEED.flatMap(({ supplier }) => [supplier.supplierProductId, supplier.supplierSku, supplier.supplierTitle].filter(Boolean).map((w) => w.toLowerCase())),
];

/** Explicit allow-list: anything not listed here never leaves the server. */
export function toPublic(product) {
  const out = {};
  for (const k of PUBLIC_FIELDS) if (product[k] !== undefined) out[k] = product[k];
  out.colors = (product.colors || []).map((c) => ({ name: c.name, hex: c.hex, images: c.images || [] }));
  return out;
}

export function publicText(product) {
  return JSON.stringify(toPublic(product)).toLowerCase();
}

export function assertPublicIsStudioNamed(product) {
  const text = publicText(product);
  return PUBLIC_FORBIDDEN.filter((word) => text.includes(word));
}

function sortProducts(list) {
  return list.slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name));
}

export function isStorefrontProduct(product) {
  return Boolean(
    product &&
    product.id &&
    AUDIENCE_IDS.includes(product.audience) &&
    KIND_IDS.includes(product.kind) &&
    !RETIRED_PRODUCT_IDS.includes(product.id)
  );
}

export function seedProducts() {
  return sortProducts(SEED.map((s) => s.product));
}

const featuredCount = (list, audience, category) =>
  list.filter((p) => p && p.active !== false && p.featured && p.audience === audience && p.category === category).length;

/** True when every audience/category group has as many featured garments as SEED (up to 20; fewer where real stock is short). */
export function featuredCatalogComplete(list) {
  if (!Array.isArray(list) || list.length < SEED.length) return false;
  const seed = SEED.map((s) => s.product);
  return AUDIENCE_IDS.every((audience) => SEASONAL_CATEGORY_IDS.every((category) =>
    featuredCount(list, audience, category) >= featuredCount(seed, audience, category)
  ));
}

export function publicCatalogBody(shipping = { flat: 800, freeOver: 15000 }) {
  return {
    ok: true,
    audiences: AUDIENCES,
    kinds: KINDS,
    categories: CATEGORIES,
    products: seedProducts().map(toPublic),
    shipping,
  };
}

/**
 * Public catalog is the current featured SEED collection.
 * Saved products overlay seed only when they share an id; leftover blob-only
 * records (including older audience-split garments) stay out of the storefront.
 * Featured flags, ranks, audience, kind and active always come from SEED so
 * public 5+5 grids cannot be displaced or unpublished by stale blobs.
 */
export function resolveCatalog(saved) {
  const seed = seedProducts();
  const seedById = new Map(seed.map((p) => [p.id, p]));
  const byId = new Map(seedById);
  for (const p of (saved || []).filter(isStorefrontProduct)) {
    const base = seedById.get(p.id);
    if (!base) continue;
    byId.set(p.id, {
      ...base,
      ...p,
      id: base.id,
      slug: base.slug,
      active: true,
      featured: base.featured,
      featuredRank: base.featuredRank,
      audience: base.audience,
      kind: base.kind,
      category: base.category,
    });
  }
  const list = sortProducts([...byId.values()]);
  return featuredCatalogComplete(list) ? list : seed;
}

async function readSavedProducts() {
  try {
    return await listJSON("products/");
  } catch {
    return [];
  }
}

export async function loadProducts() {
  return resolveCatalog(await readSavedProducts());
}

export async function loadProduct(id) {
  return (await loadProducts()).find((p) => p.id === id) || null;
}

export async function loadSupplier(id) {
  const saved = await getJSON(`supplier/${id}`);
  if (saved) return saved;
  return SEED.find((s) => s.product.id === id)?.supplier || null;
}

export function unitPrice(product, size) {
  return product.price + ((product.sizeUpcharges || {})[size] || 0);
}

export function unitCost(supplier, size) {
  if (!supplier) return null;
  return (supplier.unitCost || 0) + ((supplier.sizeCostUpcharges || {})[size] || 0) + (supplier.printCost || 0);
}
