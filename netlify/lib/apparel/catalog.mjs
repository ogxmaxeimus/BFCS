import { data, getJSON, listJSON } from "./store.mjs";

export const CATEGORIES = [
  { id: "t-shirts", name: "T-Shirts" },
  { id: "long-sleeve", name: "Long-Sleeve Shirts" },
  { id: "sweatshirts", name: "Sweatshirts" },
  { id: "hoodies", name: "Hoodies" },
  { id: "kids", name: "Kids' Apparel" },
  { id: "headwear", name: "Headwear" },
  { id: "custom", name: "Custom Apparel" },
];
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
export const PLACEMENTS = ["front", "back", "left-sleeve", "right-sleeve"];
export const SILHOUETTES = ["tee", "longsleeve", "crew", "hoodie", "cap", "beanie"];

const ADULT_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const KIDS_SIZES = ["2T", "3T", "4T", "Youth S", "Youth M", "Youth L", "Youth XL"];
const PLUS = { "2XL": 200, "3XL": 400 };

const tshirtGuide = {
  unit: "in",
  columns: ["Chest width", "Body length"],
  rows: { XS: [16.5, 27], S: [18, 28], M: [20, 29], L: [22, 30], XL: [24, 31], "2XL": [26, 32], "3XL": [28, 33] },
};
const fleeceGuide = {
  unit: "in",
  columns: ["Chest width", "Body length", "Sleeve"],
  rows: { XS: [19, 26, 32], S: [20, 27, 33], M: [22, 28, 34], L: [24, 29, 35], XL: [26, 30, 36], "2XL": [28, 31, 37], "3XL": [30, 32, 37.5] },
};
const kidsGuide = {
  unit: "in",
  columns: ["Chest width", "Body length"],
  rows: { "2T": [11.5, 15], "3T": [12, 16], "4T": [12.5, 17], "Youth S": [15, 19.5], "Youth M": [16, 21.5], "Youth L": [17, 23.5], "Youth XL": [18, 25] },
};

const INK = { name: "Ink", hex: "#1e1e1e" };
const BONE = { name: "Bone", hex: "#ebe6da" };
const STUDIO_BLUE = { name: "Studio Blue", hex: "#1e5a9c" };
const SLATE = { name: "Slate", hex: "#5c6670" };
const OLIVE = { name: "Olive", hex: "#5d6248" };
const HEATHER = { name: "Heather Grey", hex: "#b9b9b4" };

/**
 * Sample catalog shown until real products are saved from the admin dashboard.
 * Every entry is flagged `placeholder: true`; prices and supplier values are illustrative only.
 */
export const SEED = [
  {
    product: {
      id: "studio-heavyweight-tee", slug: "studio-heavyweight-tee", name: "Studio Heavyweight Tee",
      category: "t-shirts", silhouette: "tee", price: 4200, sizeUpcharges: PLUS,
      tagline: "A dense, structured everyday tee.",
      description: "Cut from heavyweight combed cotton with a boxy, slightly dropped shoulder. Garment dyed for depth of color and a broken-in hand from the first wear.",
      colors: [INK, BONE, STUDIO_BLUE, OLIVE], sizes: ADULT_SIZES, sizeGuide: tshirtGuide,
      specs: ["6.5 oz / 220 GSM", "100% combed ring-spun cotton", "Boxy fit, dropped shoulder", "Ribbed crew collar", "Pre-shrunk, garment dyed"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true,
    },
    supplier: { supplierProductId: "", unitCost: 1450, sizeCostUpcharges: { "2XL": 150, "3XL": 300 } },
  },
  {
    product: {
      id: "essential-tee", slug: "essential-tee", name: "Essential Tee",
      category: "t-shirts", silhouette: "tee", price: 3400, sizeUpcharges: PLUS,
      tagline: "Midweight, clean lines, true to size.",
      description: "A refined classic-fit tee in soft midweight jersey. The layer you reach for first.",
      colors: [BONE, INK, HEATHER], sizes: ADULT_SIZES, sizeGuide: tshirtGuide,
      specs: ["5.3 oz / 180 GSM", "100% ring-spun cotton (Heather: 90/10 cotton/poly)", "Classic fit", "Side-seamed"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve"],
    },
    supplier: { supplierProductId: "", unitCost: 1050, sizeCostUpcharges: { "2XL": 150, "3XL": 300 } },
  },
  {
    product: {
      id: "atelier-long-sleeve", slug: "atelier-long-sleeve", name: "Atelier Long Sleeve",
      category: "long-sleeve", silhouette: "longsleeve", price: 4800, sizeUpcharges: PLUS,
      tagline: "Heavyweight jersey with ribbed cuffs.",
      description: "A long-sleeve built like our heavyweight tee, finished with rib-knit cuffs and a relaxed body.",
      colors: [INK, BONE, SLATE], sizes: ADULT_SIZES, sizeGuide: fleeceGuide,
      specs: ["6.5 oz / 220 GSM", "100% combed cotton", "Relaxed fit", "1x1 rib cuffs"],
      care: "Machine wash cold, inside out. Lay flat to dry.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true,
    },
    supplier: { supplierProductId: "", unitCost: 1750, sizeCostUpcharges: { "2XL": 200, "3XL": 350 } },
  },
  {
    product: {
      id: "foundry-crewneck", slug: "foundry-crewneck", name: "Foundry Crewneck",
      category: "sweatshirts", silhouette: "crew", price: 6800, sizeUpcharges: PLUS,
      tagline: "Brushed fleece, substantial and soft.",
      description: "A structured crewneck sweatshirt in brushed-back fleece with rib trim at the collar, cuffs and hem.",
      colors: [HEATHER, INK, OLIVE], sizes: ADULT_SIZES, sizeGuide: fleeceGuide,
      specs: ["12 oz / 400 GSM fleece", "80% cotton / 20% polyester", "Brushed interior", "Regular fit"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"],
    },
    supplier: { supplierProductId: "", unitCost: 2600, sizeCostUpcharges: { "2XL": 250, "3XL": 450 } },
  },
  {
    product: {
      id: "studio-hoodie", slug: "studio-hoodie", name: "Studio Hoodie",
      category: "hoodies", silhouette: "hoodie", price: 7800, sizeUpcharges: PLUS,
      tagline: "Double-lined hood, heavyweight fleece.",
      description: "Our signature pullover. Heavyweight fleece, a double-layer hood without drawcords for a clean silhouette, and a kangaroo pocket.",
      colors: [INK, BONE, STUDIO_BLUE, HEATHER], sizes: ADULT_SIZES, sizeGuide: fleeceGuide,
      specs: ["14 oz / 470 GSM fleece", "80% cotton / 20% polyester", "Double-lined hood", "Kangaroo pocket", "Relaxed fit"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true,
    },
    supplier: { supplierProductId: "", unitCost: 3100, sizeCostUpcharges: { "2XL": 250, "3XL": 450 } },
  },
  {
    product: {
      id: "little-studio-tee", slug: "little-studio-tee", name: "Little Studio Tee",
      category: "kids", silhouette: "tee", price: 2600, sizeUpcharges: {},
      tagline: "Soft, durable, made for play.",
      description: "A soft cotton tee sized for toddlers and youth, built to hold up to everyday wear and washing.",
      colors: [BONE, INK, STUDIO_BLUE], sizes: KIDS_SIZES, sizeGuide: kidsGuide,
      specs: ["4.5 oz / 150 GSM", "100% ring-spun cotton", "Tag-free neck label"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"],
    },
    supplier: { supplierProductId: "", unitCost: 850, sizeCostUpcharges: {} },
  },
  {
    product: {
      id: "six-panel-cap", slug: "six-panel-cap", name: "Six-Panel Cap",
      category: "headwear", silhouette: "cap", price: 3600, sizeUpcharges: {},
      tagline: "Unstructured cotton twill.",
      description: "A low-profile, unstructured six-panel cap in washed cotton twill with an adjustable strap.",
      colors: [INK, BONE, OLIVE], sizes: ["One Size"], sizeGuide: { unit: "in", columns: ["Circumference"], rows: { "One Size": ["21.5–23.5 (adjustable)"] } },
      specs: ["100% cotton twill", "Unstructured, low profile", "Adjustable strap closure", "Embroidered finish"],
      care: "Spot clean only.", placements: ["front"],
    },
    supplier: { supplierProductId: "", unitCost: 1100, sizeCostUpcharges: {} },
  },
  {
    product: {
      id: "rib-knit-beanie", slug: "rib-knit-beanie", name: "Rib-Knit Beanie",
      category: "headwear", silhouette: "beanie", price: 3000, sizeUpcharges: {},
      tagline: "Fold-over cuff, fine rib.",
      description: "A close-fitting fine rib beanie with a deep fold-over cuff, finished with a woven studio label.",
      colors: [INK, HEATHER, STUDIO_BLUE], sizes: ["One Size"], sizeGuide: { unit: "in", columns: ["Length (cuff folded)"], rows: { "One Size": [9] } },
      specs: ["100% acrylic rib knit", "Fold-over cuff", "One size fits most"],
      care: "Hand wash cold. Lay flat to dry.", placements: ["front"],
    },
    supplier: { supplierProductId: "", unitCost: 800, sizeCostUpcharges: {} },
  },
].map(({ product, supplier }) => ({
  product: { active: true, customizable: true, placeholder: true, images: [], sortOrder: 0, featured: false, ...product },
  supplier: { supplierName: "", supplierSku: "", variantSkus: {}, printCost: 0, notes: "", ...supplier },
}));

const PUBLIC_FIELDS = [
  "id", "slug", "name", "category", "silhouette", "tagline", "description", "price", "sizeUpcharges",
  "colors", "sizes", "sizeGuide", "specs", "care", "images", "placements", "featured", "customizable",
  "placeholder", "sortOrder",
];

/** Explicit allow-list: anything not listed here never leaves the server. */
export function toPublic(product) {
  const out = {};
  for (const k of PUBLIC_FIELDS) if (product[k] !== undefined) out[k] = product[k];
  out.colors = (product.colors || []).map((c) => ({ name: c.name, hex: c.hex, images: c.images || [] }));
  return out;
}

/** Falls back to the sample catalog only while no product has been saved. */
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
