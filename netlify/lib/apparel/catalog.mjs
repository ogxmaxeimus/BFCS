import { data, getJSON, listJSON } from "./store.mjs";

export const CATEGORIES = [
  { id: "t-shirts", name: "T-Shirts" },
  { id: "long-sleeve", name: "Long-Sleeve Shirts" },
  { id: "sweatshirts", name: "Sweatshirts" },
  { id: "hoodies", name: "Hoodies" },
  { id: "kids", name: "Kids' Apparel" },
  { id: "custom", name: "Custom Apparel" },
];
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
export const PLACEMENTS = ["front", "back", "left-sleeve", "right-sleeve"];
export const SILHOUETTES = ["tee", "longsleeve", "crew", "hoodie"];

const XS_2XL = ["XS", "S", "M", "L", "XL", "2XL"];
const S_3XL = ["S", "M", "L", "XL", "2XL", "3XL"];
const S_2XL = ["S", "M", "L", "XL", "2XL"];
const KIDS_HEIGHT = ["120", "130", "140", "150", "160", "170", "180"];
const PLUS_2XL = { "2XL": 200 };
const PLUS_2_3 = { "2XL": 200, "3XL": 400 };

function guide(unit, columns, rows, sizes) {
  const picked = {};
  for (const size of sizes) if (rows[size]) picked[size] = rows[size];
  return { unit, columns, rows: picked };
}

const teeRows = { XS: [16.5, 27], S: [18, 28], M: [20, 29], L: [22, 30], XL: [24, 31], "2XL": [26, 32], "3XL": [28, 33] };
const fleeceRows = { XS: [19, 26, 32], S: [20, 27, 33], M: [22, 28, 34], L: [24, 29, 35], XL: [26, 30, 36], "2XL": [28, 31, 37], "3XL": [30, 32, 37.5] };
const kidsRows = {
  120: ["47 in / 120 cm", "4–5 yrs"],
  130: ["51 in / 130 cm", "5–6 yrs"],
  140: ["55 in / 140 cm", "7–8 yrs"],
  150: ["59 in / 150 cm", "9–10 yrs"],
  160: ["63 in / 160 cm", "11–12 yrs"],
  170: ["67 in / 170 cm", "13–14 yrs"],
  180: ["71 in / 180 cm", "15–16 yrs"],
};

const INK = { name: "Ink", hex: "#1e1e1e" };
const BONE = { name: "Bone", hex: "#ebe6da" };
const STUDIO_BLUE = { name: "Studio Blue", hex: "#1e5a9c" };
const SLATE = { name: "Slate", hex: "#5c6670" };
const OLIVE = { name: "Olive", hex: "#5d6248" };
const HEATHER = { name: "Heather Grey", hex: "#d2d1d6" };
const SAND = { name: "Sand", hex: "#ae9b7a" };
const BLUSH = { name: "Blush", hex: "#f5bfd1" };
const WINE = { name: "Wine", hex: "#612736" };
const SKY = { name: "Sky", hex: "#b7d9f4" };
const NAVY = { name: "Navy", hex: "#292f3f" };

/**
 * Catalog uses real blank garments from the studio's supplier, with studio names
 * and copy only. Supplier style codes stay on the private supplier record.
 * Laid-flat measurements are typical for each cut; replace them in admin with
 * the official size guide before taking bulk orders. Starting wholesale (from
 * public list prices) is stored as unitCost for margin tracking.
 */
export const SEED = [
  {
    product: {
      id: "studio-heavyweight-tee", slug: "studio-heavyweight-tee", name: "Studio Heavyweight Tee",
      category: "t-shirts", silhouette: "tee", price: 4200, sizeUpcharges: PLUS_2XL,
      tagline: "Dense cotton, loose through the body.",
      description: "A heavyweight cotton tee with a loose, dropped-shoulder cut. Thick enough to hold a print cleanly, soft enough for everyday wear.",
      colors: [INK, BONE, STUDIO_BLUE, OLIVE], sizes: XS_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, XS_2XL),
      specs: ["9.7 oz / 330 GSM", "100% cotton", "Loose fit, dropped shoulder", "Crew neck"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true,
    },
    supplier: {
      supplierProductId: "RG0001", unitCost: 1299, sizeCostUpcharges: { "2XL": 150 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "studio-cotton-tee", slug: "studio-cotton-tee", name: "Studio Cotton Tee",
      category: "t-shirts", silhouette: "tee", price: 3400, sizeUpcharges: PLUS_2_3,
      tagline: "Midweight cotton, oversized hang.",
      description: "A 260 GSM cotton tee with an oversized silhouette. The everyday layer for studio graphics.",
      colors: [HEATHER, BONE, INK], sizes: S_3XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_3XL),
      specs: ["7.7 oz / 260 GSM", "100% cotton", "Loose / oversized fit", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve"],
    },
    supplier: {
      supplierProductId: "RT0063", unitCost: 599, sizeCostUpcharges: { "2XL": 150, "3XL": 300 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "atelier-long-sleeve", slug: "atelier-long-sleeve", name: "Atelier Long Sleeve",
      category: "long-sleeve", silhouette: "longsleeve", price: 4800, sizeUpcharges: PLUS_2XL,
      tagline: "Heavyweight cotton, ribbed cuffs.",
      description: "A substantial cotton long-sleeve with a relaxed body and rib knit at the cuffs. Built for front, back and sleeve prints.",
      colors: [SAND, INK, BONE, SLATE], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["9.4 oz / 320 GSM", "Cotton jersey", "Relaxed fit", "Ribbed cuffs"],
      care: "Machine wash cold, inside out. Lay flat to dry.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true,
    },
    supplier: {
      supplierProductId: "RT0068", unitCost: 1199, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "foundry-crewneck", slug: "foundry-crewneck", name: "Foundry Crewneck",
      category: "sweatshirts", silhouette: "crew", price: 6800, sizeUpcharges: PLUS_2XL,
      tagline: "Heavyweight fleece, classic crew.",
      description: "A 320 GSM cotton-blend crewneck with a loose cut. Rib at the collar, cuffs and hem. Prints sit well on the chest or back.",
      colors: [BLUSH, INK, OLIVE, HEATHER], sizes: XS_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, XS_2XL),
      specs: ["9.4 oz / 320 GSM fleece", "85% cotton / 15% polyester", "Loose fit", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"],
    },
    supplier: {
      supplierProductId: "RW0003", unitCost: 1299, sizeCostUpcharges: { "2XL": 250 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "heavyweight-studio-sweatshirt", slug: "heavyweight-studio-sweatshirt", name: "Heavyweight Studio Sweatshirt",
      category: "sweatshirts", silhouette: "crew", price: 7200, sizeUpcharges: PLUS_2_3,
      tagline: "400 GSM fleece, dropped shoulder.",
      description: "A heavyweight crewneck with a loose, dropped-shoulder cut. Dense fleece that holds its shape, with enough body for a clean print on the chest or back.",
      colors: [WINE, INK, BONE, HEATHER, STUDIO_BLUE, OLIVE], sizes: S_3XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_3XL),
      specs: ["11.8 oz / 400 GSM fleece", "Cotton-polyester-spandex blend", "Loose fit, dropped shoulder", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true,
    },
    supplier: {
      supplierProductId: "RW0029", supplierSku: "RW0029-P001-V3", unitCost: 1699, sizeCostUpcharges: { "2XL": 250, "3XL": 400 },
      notes: "Official blank title withheld from storefront. Unisex S–3XL, 9 mill colors. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "studio-hoodie", slug: "studio-hoodie", name: "Studio Hoodie",
      category: "hoodies", silhouette: "hoodie", price: 7800, sizeUpcharges: PLUS_2XL,
      tagline: "430 GSM fleece, dropped shoulder.",
      description: "Our signature pullover. Heavyweight cotton-blend fleece, an oversized dropped-shoulder cut, a kangaroo pocket and ribbed cuffs.",
      colors: [NAVY, INK, BONE, STUDIO_BLUE, HEATHER], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["12.7 oz / 430 GSM fleece", "56% cotton / 44% polyester", "Oversized, dropped shoulder", "Kangaroo pocket"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true,
    },
    supplier: {
      supplierProductId: "RW0016", unitCost: 2299, sizeCostUpcharges: { "2XL": 250 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-tee", slug: "little-studio-tee", name: "Little Studio Tee",
      category: "kids", silhouette: "tee", price: 2600, sizeUpcharges: {},
      tagline: "Soft cotton, sized by height.",
      description: "A midweight kids' cotton tee. Sizes follow height in centimetres so the fit stays consistent as they grow.",
      colors: [SKY, BONE, INK, STUDIO_BLUE], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["5.2 oz / 175 GSM", "Cotton jersey", "Relaxed kids' fit", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"],
    },
    supplier: {
      supplierProductId: "KT0001", unitCost: 699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Height sizes 120–180. Confirm size chart on the supplier product page before bulk.",
    },
  },
].map(({ product, supplier }) => ({
  product: {
    active: true, customizable: true, placeholder: false,
    images: [`/assets/apparel/${product.id}.jpg`],
    sortOrder: 0, featured: false, ...product,
  },
  supplier: { supplierName: "", supplierSku: "", variantSkus: {}, printCost: 0, notes: "", ...supplier },
}));

export const RETIRED_PRODUCT_IDS = ["essential-tee"];

const PUBLIC_FIELDS = [
  "id", "slug", "name", "category", "silhouette", "tagline", "description", "price", "sizeUpcharges",
  "colors", "sizes", "sizeGuide", "specs", "care", "images", "placements", "featured", "customizable",
  "placeholder", "sortOrder",
];

const PUBLIC_FORBIDDEN = [
  "tapstitch", "rt0063", "rt0068", "rg0001", "rw0003", "rw0016", "rw0029", "kt0001",
  "essential cotton", "essential heavyweight", "essential kids", "p001-v3",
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

/** Falls back to the built-in catalog only while no product has been saved. */
export async function loadProducts() {
  const saved = await listJSON("products/");
  const list = saved.length ? saved : SEED.map((s) => s.product);
  return list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name));
}

export async function loadProduct(id) {
  return (await loadProducts()).find((p) => p.id === id) || null;
}

export async function loadSupplier(id) {
  const saved = await getJSON(`supplier/${id}`);
  if (saved) return saved;
  const { blobs } = await data().list({ prefix: "products/" });
  return blobs.length ? null : SEED.find((s) => s.product.id === id)?.supplier || null;
}

export function unitPrice(product, size) {
  return product.price + ((product.sizeUpcharges || {})[size] || 0);
}

export function unitCost(supplier, size) {
  if (!supplier) return null;
  return (supplier.unitCost || 0) + ((supplier.sizeCostUpcharges || {})[size] || 0) + (supplier.printCost || 0);
}
