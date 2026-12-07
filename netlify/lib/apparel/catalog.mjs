import { data, getJSON, listJSON } from "./store.mjs";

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
  { id: "t-shirts", name: "T-Shirts" },
  { id: "long-sleeve", name: "Long-Sleeve Shirts" },
  { id: "sweatshirts", name: "Sweatshirts" },
  { id: "hoodies", name: "Hoodies" },
  { id: "sweatpants", name: "Sweatpants" },
  { id: "shorts", name: "Shorts" },
  { id: "custom", name: "Custom Apparel" },
];
export const AUDIENCE_IDS = AUDIENCES.map((a) => a.id);
export const KIND_IDS = KINDS.map((k) => k.id);
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
export const PLACEMENTS = ["front", "back", "left-sleeve", "right-sleeve"];
export const SILHOUETTES = ["tee", "longsleeve", "crew", "hoodie", "pants", "shorts"];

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

const teeRows = { XS: [16.5, 27], S: [18, 28], M: [20, 29], L: [22, 30], XL: [24, 31], "2XL": [26, 32], "3XL": [28, 33], "4XL": [30, 34] };
const fleeceRows = { XS: [19, 26, 32], S: [20, 27, 33], M: [22, 28, 34], L: [24, 29, 35], XL: [26, 30, 36], "2XL": [28, 31, 37], "3XL": [30, 32, 37.5] };
const pantRows = {
  XS: [13, 28], S: [14, 29], M: [15.5, 30], L: [17, 30.5], XL: [18.5, 31], "2XL": [20, 31.5], "3XL": [22, 32],
  28: [14, 7], 29: [14.5, 7], 30: [15, 7.5], 31: [15.5, 7.5], 32: [16, 8], 33: [16.5, 8], 34: [17, 8],
};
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
      audience: "unisex", kind: "top", category: "t-shirts", silhouette: "tee", price: 4200, sizeUpcharges: PLUS_2XL,
      tagline: "Dense cotton, loose through the body.",
      description: "A heavyweight cotton tee with a loose, dropped-shoulder cut. Thick enough to hold a print cleanly, soft enough for everyday wear.",
      colors: [INK, BONE, STUDIO_BLUE, OLIVE], sizes: XS_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, XS_2XL),
      specs: ["9.7 oz / 330 GSM", "100% cotton", "Loose fit, dropped shoulder", "Crew neck"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "RG0001", unitCost: 1299, sizeCostUpcharges: { "2XL": 150 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "studio-cotton-tee", slug: "studio-cotton-tee", name: "Studio Cotton Tee",
      audience: "unisex", kind: "top", category: "t-shirts", silhouette: "tee", price: 3400, sizeUpcharges: PLUS_2_3,
      tagline: "Midweight cotton, oversized hang.",
      description: "A 260 GSM cotton tee with an oversized hang. The everyday layer for studio graphics.",
      colors: [HEATHER, BONE, INK], sizes: S_3XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_3XL),
      specs: ["7.7 oz / 260 GSM", "100% cotton", "Loose / oversized fit", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "RT0063", unitCost: 599, sizeCostUpcharges: { "2XL": 150, "3XL": 300 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "atelier-long-sleeve", slug: "atelier-long-sleeve", name: "Atelier Long Sleeve",
      audience: "unisex", kind: "top", category: "long-sleeve", silhouette: "longsleeve", price: 4800, sizeUpcharges: PLUS_2XL,
      tagline: "Heavyweight cotton, ribbed cuffs.",
      description: "A substantial cotton long-sleeve with a relaxed body and rib knit at the cuffs. Built for front, back and sleeve prints.",
      colors: [SAND, INK, BONE, SLATE], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["9.4 oz / 320 GSM", "Cotton jersey", "Relaxed fit", "Ribbed cuffs"],
      care: "Machine wash cold, inside out. Lay flat to dry.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "RT0068", unitCost: 1199, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "foundry-crewneck", slug: "foundry-crewneck", name: "Foundry Crewneck",
      audience: "unisex", kind: "top", category: "sweatshirts", silhouette: "crew", price: 6800, sizeUpcharges: PLUS_2XL,
      tagline: "Heavyweight fleece, classic crew.",
      description: "A 320 GSM cotton-blend crewneck with a loose cut. Rib at the collar, cuffs and hem. Prints sit well on the chest or back.",
      colors: [BLUSH, INK, OLIVE, HEATHER], sizes: XS_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, XS_2XL),
      specs: ["9.4 oz / 320 GSM fleece", "85% cotton / 15% polyester", "Loose fit", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "RW0003", unitCost: 1299, sizeCostUpcharges: { "2XL": 250 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "heavyweight-studio-sweatshirt", slug: "heavyweight-studio-sweatshirt", name: "Heavyweight Studio Sweatshirt",
      audience: "unisex", kind: "top", category: "sweatshirts", silhouette: "crew", price: 7200, sizeUpcharges: PLUS_2_3,
      tagline: "400 GSM fleece, dropped shoulder.",
      description: "A heavyweight crewneck with a loose, dropped-shoulder cut. Dense fleece that holds its shape, with enough body for a clean print on the chest or back.",
      colors: [WINE, INK, BONE, HEATHER, STUDIO_BLUE, OLIVE], sizes: S_3XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_3XL),
      specs: ["11.8 oz / 400 GSM fleece", "Cotton-polyester-spandex blend", "Loose fit, dropped shoulder", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: false, featuredRank: 0,
    },
    supplier: {
      supplierProductId: "RW0029", supplierSku: "RW0029-P001-V3", unitCost: 1699, sizeCostUpcharges: { "2XL": 250, "3XL": 400 },
      notes: "Official blank title withheld from storefront. Unisex S–3XL. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "studio-hoodie", slug: "studio-hoodie", name: "Studio Hoodie",
      audience: "unisex", kind: "top", category: "hoodies", silhouette: "hoodie", price: 7800, sizeUpcharges: PLUS_2XL,
      tagline: "430 GSM fleece, dropped shoulder.",
      description: "Our signature pullover. Heavyweight cotton-blend fleece, an oversized dropped-shoulder cut, a kangaroo pocket and ribbed cuffs.",
      colors: [NAVY, INK, BONE, STUDIO_BLUE, HEATHER], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["12.7 oz / 430 GSM fleece", "56% cotton / 44% polyester", "Oversized, dropped shoulder", "Kangaroo pocket"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "RW0016", unitCost: 2299, sizeCostUpcharges: { "2XL": 250 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-tee", slug: "little-studio-tee", name: "Little Studio Tee",
      audience: "kids", kind: "top", category: "t-shirts", silhouette: "tee", price: 2600, sizeUpcharges: {},
      tagline: "Soft cotton, sized by height.",
      description: "A midweight kids' cotton tee. Sizes follow height in centimetres so the fit stays consistent as they grow.",
      colors: [SKY, BONE, INK, STUDIO_BLUE], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["5.2 oz / 175 GSM", "Cotton jersey", "Relaxed kids' fit", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "KT0001", unitCost: 699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Height sizes 120–180. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "foundry-straight-sweats", slug: "foundry-straight-sweats", name: "Foundry Straight Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 7200, sizeUpcharges: PLUS_2XL,
      tagline: "Heavyweight fleece, straight leg.",
      description: "A 430 GSM fleece sweatpant with a straight leg and a clean hem. Cut to pair with the Foundry crew and hoodie.",
      colors: [{ name: "Heather Grey", hex: "#c0c0c5" }, { name: "Ink", hex: "#212123" }, { name: "Bone", hex: "#ebebeb" }, { name: "Sand", hex: "#dbceb8" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["12.7 oz / 430 GSM fleece", "Relaxed straight leg", "Drawstring waist", "Side pockets"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "RK0011", unitCost: 2299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "studio-joggers", slug: "studio-joggers", name: "Studio Joggers",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4800, sizeUpcharges: PLUS_2XL,
      tagline: "Midweight fleece, cuffed ankle.",
      description: "Everyday joggers in brushed fleece with a tapered leg and ribbed cuff. Soft enough to live in, structured enough to print on.",
      colors: [{ name: "Ink", hex: "#393a3c" }, { name: "Bone", hex: "#e7e6e5" }, { name: "Olive", hex: "#d6dfbb" }, { name: "Heather Grey", hex: "#c4c2bc" }], sizes: XS_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, XS_2XL),
      specs: ["9.4 oz / 320 GSM fleece", "Tapered jogger cut", "Elastic cuff", "Drawstring waist"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "RK0022", unitCost: 1299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "heavyweight-studio-shorts", slug: "heavyweight-studio-shorts", name: "Heavyweight Studio Shorts",
      audience: "unisex", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 6800, sizeUpcharges: PLUS_2XL,
      tagline: "500 GSM fleece, oversized hang.",
      description: "Heavyweight fleece shorts with a relaxed, oversized cut and a drawstring waist. Built as the warm-weather counterpart to the studio hoodie.",
      colors: [{ name: "Slate", hex: "#535458" }, { name: "Ink", hex: "#2e2e30" }, { name: "Bone", hex: "#eaeae8" }, { name: "Heather Grey", hex: "#b1b5b8" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["14.7 oz / 500 GSM fleece", "Oversized fit", "Drawstring waist", "Side pockets"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "RK0027", unitCost: 2299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "fleece-studio-pants", slug: "fleece-studio-pants", name: "Fleece Studio Pants",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 5400, sizeUpcharges: PLUS_2XL,
      tagline: "360 GSM fleece, straight through the leg.",
      description: "Solid-color fleece pants with a straight leg and a soft interior. A clean canvas for a small mark at the hip or a larger print on the thigh.",
      colors: [{ name: "Slate", hex: "#7d838a" }, { name: "Ink", hex: "#000000" }, { name: "Heather Grey", hex: "#b8b5ba" }, { name: "Studio Blue", hex: "#7f9fd2" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["10.6 oz / 360 GSM fleece", "Straight leg", "Elastic waist", "Unisex cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "R00363", unitCost: 1576, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "studio-cotton-shorts", slug: "studio-cotton-shorts", name: "Studio Cotton Shorts",
      audience: "unisex", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 4800, sizeUpcharges: PLUS_2XL,
      tagline: "Midweight cotton, easy drawstring.",
      description: "Cotton-blend shorts with a straight cut and a drawstring waist. The everyday short for studio graphics in warmer months.",
      colors: [{ name: "Sky", hex: "#a7b4d3" }, { name: "Ink", hex: "#1e1e21" }, { name: "Bone", hex: "#eae6e5" }, { name: "Heather Grey", hex: "#c6c2c3" }], sizes: S_3XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_3XL),
      specs: ["9.4 oz / 320 GSM", "Cotton blend", "Drawstring waist", "Straight cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "RK0001", unitCost: 1299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "halyard-performance-hoodie", slug: "halyard-performance-hoodie", name: "Halyard Performance Hoodie",
      audience: "men", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 4200, sizeUpcharges: PLUS_2XL,
      tagline: "Lightweight knit, raglan sleeve.",
      description: "A men's performance pullover in a stretch knit with raglan sleeves and a front pocket. Cut for movement, finished for a studio mark on the chest.",
      colors: [{ name: "Slate", hex: "#797876" }, { name: "Ink", hex: "#242626" }, { name: "Bone", hex: "#f8f7f3" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["6.9 oz / 235 GSM", "90% polyester / 10% spandex", "Raglan sleeve", "Men's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "MT0066", unitCost: 1099, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "track-crew-tee", slug: "track-crew-tee", name: "Track Crew Tee",
      audience: "men", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 3400, sizeUpcharges: PLUS_2XL,
      tagline: "Training knit, crew neck.",
      description: "A men's crewneck training tee in a lightweight performance knit. Clean through the body with enough surface for a front print.",
      colors: [{ name: "Slate", hex: "#666865" }, { name: "Ink", hex: "#141414" }, { name: "Bone", hex: "#ebeae6" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_2XL),
      specs: ["6.3 oz / 215 GSM", "Performance knit", "Crew neck", "Men's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "MT0072", unitCost: 899, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "raglan-training-tee", slug: "raglan-training-tee", name: "Raglan Training Tee",
      audience: "men", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 3400, sizeUpcharges: PLUS_2XL,
      tagline: "Raglan sleeve, athletic knit.",
      description: "A men's raglan training tee with contrast sleeves and a close athletic hang. Built for a chest or back graphic.",
      colors: [{ name: "Ink", hex: "#3f4039" }, { name: "Bone", hex: "#f3f4ee" }, { name: "Sand", hex: "#c1b8ad" }], sizes: ["S", "M", "L", "XL", "2XL", "3XL", "4XL"],
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, ["S", "M", "L", "XL", "2XL", "3XL", "4XL"]),
      specs: ["5.3 oz / 180 GSM", "Raglan sleeve", "Crew neck", "Men's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "MT0069", unitCost: 699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "foundry-raw-long-sleeve", slug: "foundry-raw-long-sleeve", name: "Foundry Raw Long Sleeve",
      audience: "men", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 5200, sizeUpcharges: PLUS_2XL,
      tagline: "Vintage wash, raw hem.",
      description: "A washed long-sleeve with a raw hem, listed with the menswear blanks. Substantial cotton that takes a print on the chest, back or sleeve.",
      colors: [{ name: "Slate", hex: "#545653" }, { name: "Ink", hex: "#1a1e21" }, { name: "Sand", hex: "#e3dbce" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["10.3 oz / 350 GSM", "Vintage wash", "Raw hem", "Long sleeve"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "UT0370", unitCost: 1699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "relay-raglan-tee", slug: "relay-raglan-tee", name: "Relay Raglan Tee",
      audience: "men", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 3400, sizeUpcharges: PLUS_2XL,
      tagline: "Light training knit, raglan cut.",
      description: "A lighter men's raglan tee for warm-weather runs and studio graphics. Mesh-like knit, short sleeve, crew neck.",
      colors: [{ name: "Ink", hex: "#3c3f44" }, { name: "Bone", hex: "#fbfbf9" }, { name: "Heather Grey", hex: "#d2d1d6" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_2XL),
      specs: ["4.9 oz / 165 GSM", "Raglan sleeve", "Crew neck", "Men's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "MT0071", unitCost: 699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "barrel-studio-pants", slug: "barrel-studio-pants", name: "Barrel Studio Pants",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 7200, sizeUpcharges: PLUS_2XL,
      tagline: "Barrel leg, mid-rise.",
      description: "Men's barrel-leg pants in a cotton weave with a relaxed hang and a zip fly. A structured bottom for a small mark at the hip.",
      colors: [{ name: "Slate", hex: "#4a4c49" }, { name: "Ink", hex: "#1a191a" }, { name: "Sand", hex: "#d9cfba" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["8.6 oz / 290 GSM", "100% cotton", "Barrel leg", "Men's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "MB0027", unitCost: 2499, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "drawstring-studio-shorts", slug: "drawstring-studio-shorts", name: "Drawstring Studio Shorts",
      audience: "men", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 5200, sizeUpcharges: PLUS_2XL,
      tagline: "Loose fit, heavyweight short.",
      description: "Men's loose-fit drawstring shorts in a substantial cotton. Cut easy through the thigh with a clean surface for a print.",
      colors: [{ name: "Heather Grey", hex: "#a4a9ac" }, { name: "Ink", hex: "#1e1e1e" }, { name: "Bone", hex: "#ebe6da" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["11.2 oz / 380 GSM", "Loose fit", "Drawstring waist", "Men's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "MB0018", unitCost: 1499, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "tapered-studio-joggers", slug: "tapered-studio-joggers", name: "Tapered Studio Joggers",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4200, sizeUpcharges: PLUS_2XL,
      tagline: "Tapered leg, drawstring waist.",
      description: "Men's tapered joggers with a drawstring waist. A straightforward bottom for sets with the training tees.",
      colors: [{ name: "Heather Grey", hex: "#92979a" }, { name: "Ink", hex: "#232e30" }, { name: "Bone", hex: "#ebe6da" }], sizes: ["M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, ["M", "L", "XL", "2XL"]),
      specs: ["9.7 oz / 330 GSM", "Tapered leg", "Drawstring waist", "Men's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "MB0002", unitCost: 999, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "piping-studio-sweats", slug: "piping-studio-sweats", name: "Piping Studio Sweats",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6200, sizeUpcharges: PLUS_2XL,
      tagline: "Straight leg, side piping.",
      description: "Men's straight-leg sweatpants with a piped side seam. Athletic without looking loud, ready for a small studio mark.",
      colors: [{ name: "Ink", hex: "#22272b" }, { name: "Bone", hex: "#f5f5ff" }, { name: "Heather Grey", hex: "#d2d1d6" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, ["S", "M", "L", "XL"]),
      specs: ["8.4 oz / 285 GSM", "Straight leg", "Side piping", "Men's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "MB0024", unitCost: 1999, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "vintage-denim-shorts", slug: "vintage-denim-shorts", name: "Vintage Denim Shorts",
      audience: "men", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 6200, sizeUpcharges: PLUS_2XL,
      tagline: "Washed denim, five-pocket.",
      description: "Men's vintage-wash denim shorts in a classic five-pocket cut. A heavier bottom for a small mark on the thigh.",
      colors: [{ name: "Slate", hex: "#848c90" }, { name: "Ink", hex: "#1e1e1e" }, { name: "Bone", hex: "#ebe6da" }], sizes: ["28", "29", "30", "31", "32", "33", "34"],
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, ["28", "29", "30", "31", "32", "33", "34"]),
      specs: ["10.6 oz / 360 GSM", "Washed denim", "Five-pocket", "Men's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "MB0020", unitCost: 1999, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "atelier-crop-tee", slug: "atelier-crop-tee", name: "Atelier Crop Tee",
      audience: "women", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 3800, sizeUpcharges: PLUS_2XL,
      tagline: "Slim crop, crew neck.",
      description: "A women's slim-fit cropped tee in a soft stretch knit. Hits at the waist, with a clean ribbed crew for a chest print.",
      colors: [{ name: "Heather Grey", hex: "#c3c3c6" }, { name: "Ink", hex: "#212020" }, { name: "Bone", hex: "#f0f1ec" }, { name: "Sand", hex: "#dbd5ca" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_2XL),
      specs: ["6.5 oz / 220 GSM", "Slim crop", "Crew neck", "Women's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "WT0056", unitCost: 899, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "varsity-stripe-tee", slug: "varsity-stripe-tee", name: "Varsity Stripe Tee",
      audience: "women", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 3600, sizeUpcharges: PLUS_2XL,
      tagline: "Contrast stripe, women's tee.",
      description: "A women's varsity-stripe tee with a classic short-sleeve hang. Contrast tipping that still leaves room for a studio graphic.",
      colors: [{ name: "Studio Blue", hex: "#23293a" }, { name: "Ink", hex: "#212025" }, { name: "Bone", hex: "#ededed" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_2XL),
      specs: ["6.5 oz / 220 GSM", "Varsity stripe", "Crew neck", "Women's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "WT0066", unitCost: 899, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "mock-neck-studio-crew", slug: "mock-neck-studio-crew", name: "Mock Neck Studio Crew",
      audience: "women", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 5800, sizeUpcharges: PLUS_2XL,
      tagline: "Mock neck, women's fleece.",
      description: "A women's mock-neck crewneck in midweight fleece. Close through the shoulder with a clean chest for a print.",
      colors: [{ name: "Bone", hex: "#cdcccb" }, { name: "Ink", hex: "#1e1e1e" }, { name: "Heather Grey", hex: "#d2d1d6" }], sizes: ["S", "M", "L"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L"]),
      specs: ["10.3 oz / 350 GSM fleece", "Mock neck", "Women's cut", "Rib trim"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "WT0211", unitCost: 1699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "cropped-studio-hoodie", slug: "cropped-studio-hoodie", name: "Cropped Studio Hoodie",
      audience: "women", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 7200, sizeUpcharges: PLUS_2XL,
      tagline: "Cropped hoodie, side zip.",
      description: "A women's cropped hoodie with paneled sides and a zipper detail. Heavy enough to hold a print on the chest or back.",
      colors: [{ name: "Heather Grey", hex: "#999d9e" }, { name: "Ink", hex: "#1c1d1f" }, { name: "Bone", hex: "#ebe6da" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L", "XL"]),
      specs: ["10.0 oz / 340 GSM", "Cropped length", "Side zipper", "Women's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "WT0357", unitCost: 2499, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "slim-raglan-long-sleeve", slug: "slim-raglan-long-sleeve", name: "Slim Raglan Long Sleeve",
      audience: "women", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 3600, sizeUpcharges: {},
      tagline: "Slim raglan, long sleeve.",
      description: "A women's slim raglan long-sleeve in a light knit. Close through the body, with sleeve and chest print placements.",
      colors: [{ name: "Bone", hex: "#e0e0e0" }, { name: "Ink", hex: "#252525" }, { name: "Sand", hex: "#f7ecd8" }], sizes: ["S", "M", "L"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L"]),
      specs: ["6.8 oz / 230 GSM", "Slim raglan", "Long sleeve", "Women's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "WT0226", unitCost: 699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "barrel-studio-sweats", slug: "barrel-studio-sweats", name: "Barrel Studio Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6800, sizeUpcharges: {},
      tagline: "Barrel leg, women's fleece.",
      description: "Women's barrel-leg sweatpants in midweight fleece. A full-length bottom with room for a small mark at the hip.",
      colors: [{ name: "Heather Grey", hex: "#9ea0a2" }, { name: "Ink", hex: "#1c1d1f" }, { name: "Bone", hex: "#ebe6da" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, ["S", "M", "L", "XL"]),
      specs: ["10.0 oz / 340 GSM fleece", "Barrel leg", "Women's cut", "Elastic waist"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "WB0144", unitCost: 2299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "atelier-joggers", slug: "atelier-joggers", name: "Atelier Joggers",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4800, sizeUpcharges: {},
      tagline: "Tapered fleece, cuffed ankle.",
      description: "Women's joggers in a soft fleece with a tapered leg and cuff. The everyday bottom for studio sets.",
      colors: [{ name: "Bone", hex: "#ddddd9" }, { name: "Ink", hex: "#1c191d" }, { name: "Heather Grey", hex: "#cdcdc6" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, ["S", "M", "L", "XL"]),
      specs: ["9.1 oz / 310 GSM fleece", "Tapered jogger", "Cuffed ankle", "Women's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "WK0010", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "studio-fleece-shorts", slug: "studio-fleece-shorts", name: "Studio Fleece Shorts",
      audience: "women", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 4600, sizeUpcharges: {},
      tagline: "Fleece short, drawstring waist.",
      description: "Women's fleece drawstring shorts. A shorter inseam with a clean thigh for a small graphic.",
      colors: [{ name: "Bone", hex: "#cecfce" }, { name: "Ink", hex: "#2a2a2c" }, { name: "Heather Grey", hex: "#cdcdcd" }], sizes: ["S", "M", "L"],
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, ["S", "M", "L"]),
      specs: ["10.3 oz / 350 GSM fleece", "Drawstring waist", "Women's cut", "Relaxed short"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "WK0004", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "wide-leg-studio-sweats", slug: "wide-leg-studio-sweats", name: "Wide-Leg Studio Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 5200, sizeUpcharges: {},
      tagline: "Wide leg, easy drape.",
      description: "Women's wide-leg sweatpants with a fluid hang. Soft through the hip, straight through the hem.",
      colors: [{ name: "Ink", hex: "#4d3f32" }, { name: "Bone", hex: "#ebe6da" }, { name: "Heather Grey", hex: "#d2d1d6" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, ["S", "M", "L", "XL"]),
      specs: ["6.5 oz / 220 GSM", "Wide leg", "Women's cut", "Elastic waist"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "WB0142", unitCost: 1499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "track-stripe-shorts", slug: "track-stripe-shorts", name: "Track Stripe Shorts",
      audience: "women", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 4600, sizeUpcharges: PLUS_2XL,
      tagline: "Contrast stripe, track short.",
      description: "Women's contrast-stripe track shorts with a cream waistband. A short cut with room for a small mark on the hip.",
      colors: [{ name: "Ink", hex: "#22273a" }, { name: "Bone", hex: "#e7e7e7" }, { name: "Heather Grey", hex: "#d2d1d6" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["6.5 oz / 220 GSM", "Contrast stripe", "Drawstring waist", "Women's cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "WB0014", unitCost: 1299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-hoodie", slug: "little-studio-hoodie", name: "Little Studio Hoodie",
      audience: "kids", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 4800, sizeUpcharges: {},
      tagline: "Kids' fleece, kangaroo pocket.",
      description: "A kids' fleece hoodie with a dropped shoulder and a front pocket. Sized by height so the fit stays consistent as they grow.",
      colors: [{ name: "Heather Grey", hex: "#c8c8c8" }, { name: "Ink", hex: "#1e1e1e" }, { name: "Bone", hex: "#ebe6da" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["10.8 oz / 365 GSM fleece", "Kangaroo pocket", "Height sizes", "Kids' cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "KW0002", unitCost: 1999, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-crew", slug: "little-studio-crew", name: "Little Studio Crew",
      audience: "kids", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 4200, sizeUpcharges: {},
      tagline: "Kids' fleece crewneck.",
      description: "A kids' fleece crewneck with a loose hang and a ribbed collar. The companion piece to the Little Studio hoodie.",
      colors: [{ name: "Sand", hex: "#c8b9a5" }, { name: "Ink", hex: "#1d1c21" }, { name: "Bone", hex: "#f1f0ec" }, { name: "Heather Grey", hex: "#d7d8d7" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["10.8 oz / 365 GSM fleece", "Crew neck", "Height sizes", "Kids' cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "KW0001", unitCost: 1499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-long-sleeve", slug: "little-studio-long-sleeve", name: "Little Studio Long Sleeve",
      audience: "kids", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 3400, sizeUpcharges: {},
      tagline: "Drop-shoulder long sleeve.",
      description: "A kids' drop-shoulder long-sleeve tee. Soft cotton, height-sized, ready for a chest or sleeve print.",
      colors: [{ name: "Heather Grey", hex: "#c2c4c3" }, { name: "Ink", hex: "#181818" }, { name: "Bone", hex: "#f0f0f0" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["6.5 oz / 220 GSM", "Drop shoulder", "Height sizes", "Kids' cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "KT0007", unitCost: 1099, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-crew-tee", slug: "little-crew-tee", name: "Little Crew Tee",
      audience: "kids", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 2800, sizeUpcharges: {},
      tagline: "Solid cotton, kids' crew.",
      description: "A solid kids' crewneck tee in midweight cotton. A second kids' tee cut alongside the Little Studio Tee.",
      colors: [{ name: "Bone", hex: "#c4d8de" }, { name: "Slate", hex: "#c8dbe7" }, { name: "Ink", hex: "#1e1e1e" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["6.5 oz / 220 GSM", "Crew neck", "Height sizes", "Kids' cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "KT0010", unitCost: 699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-joggers", slug: "little-studio-joggers", name: "Little Studio Joggers",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 3800, sizeUpcharges: {},
      tagline: "Kids' fleece, cuffed ankle.",
      description: "Kids' fleece joggers with a cuffed ankle and an elastic waist. Cut to pair with the Little Studio hoodie.",
      colors: [{ name: "Heather Grey", hex: "#c1c1bc" }, { name: "Ink", hex: "#242424" }, { name: "Bone", hex: "#ebe6da" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["10.8 oz / 365 GSM fleece", "Cuffed jogger", "Height sizes", "Kids' cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "KK0003", unitCost: 1499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-straight-sweats", slug: "little-straight-sweats", name: "Little Straight Sweats",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 3600, sizeUpcharges: {},
      tagline: "Straight-leg kids' sweatpant.",
      description: "Kids' straight-leg sweatpants with a relaxed hang. An easy bottom for a small mark on the thigh.",
      colors: [{ name: "Heather Grey", hex: "#bbbabe" }, { name: "Ink", hex: "#1f1f1f" }, { name: "Bone", hex: "#ebe6da" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["8.0 oz / 270 GSM", "Straight leg", "Height sizes", "Kids' cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "KK0002", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-shorts", slug: "little-studio-shorts", name: "Little Studio Shorts",
      audience: "kids", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 3200, sizeUpcharges: {},
      tagline: "French terry kids' short.",
      description: "Kids' French terry shorts with an elastic waist and a straight leg. The warm-weather bottom in the kids' set.",
      colors: [{ name: "Ink", hex: "#161616" }, { name: "Heather Grey", hex: "#d0d0d0" }, { name: "Bone", hex: "#ebe6da" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["7.4 oz / 250 GSM", "French terry", "Height sizes", "Kids' cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "KK0001", unitCost: 999, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-tape-sweats", slug: "little-tape-sweats", name: "Little Tape Sweats",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4200, sizeUpcharges: {},
      tagline: "Contrast tape, kids' sweatpant.",
      description: "Kids' sweatpants with contrast side tape. A sport-leaning bottom that still reads as a studio piece.",
      colors: [{ name: "Studio Blue", hex: "#253350" }, { name: "Ink", hex: "#1f1f1f" }, { name: "Bone", hex: "#ebe6da" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["8.3 oz / 280 GSM", "Contrast tape", "Height sizes", "Kids' cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "KK0004", unitCost: 1699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-wide-leg-sweats", slug: "little-wide-leg-sweats", name: "Little Wide-Leg Sweats",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4000, sizeUpcharges: {},
      tagline: "Wide leg, kids' fleece.",
      description: "Kids' wide-leg sweatpants with a loose hang. Soft through the hip, easy to move in.",
      colors: [{ name: "Slate", hex: "#555451" }, { name: "Heather Grey", hex: "#c5c7ce" }, { name: "Ink", hex: "#1e1e1e" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["7.7 oz / 260 GSM", "Wide leg", "Height sizes", "Kids' cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "KB0005", unitCost: 1499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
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
  "id", "slug", "name", "audience", "kind", "category", "silhouette", "tagline", "description", "price", "sizeUpcharges",
  "colors", "sizes", "sizeGuide", "specs", "care", "images", "placements", "featured", "featuredRank", "customizable",
  "placeholder", "sortOrder",
];

const PUBLIC_FORBIDDEN = [
  "tapstitch", "kb0005", "kk0001", "kk0002", "kk0003", "kk0004", "kt0001", "kt0007", "kt0010", "kw0001", "kw0002", "mb0002", "mb0018", "mb0020", "mb0024", "mb0027", "mt0066", "mt0069", "mt0071", "mt0072", "r00363", "rg0001", "rk0001", "rk0011", "rk0022", "rk0027", "rt0063", "rt0068", "rw0003", "rw0016", "rw0029", "ut0370", "wb0014", "wb0142", "wb0144", "wk0004", "wk0010", "wt0056", "wt0066", "wt0211", "wt0226", "wt0357",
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
