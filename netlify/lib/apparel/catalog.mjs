import { getJSON, listJSON } from "./store.mjs";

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
const KIDS_YOUNG = ["110", "120", "130", "140", "150"];
const NUM_4_12 = ["4", "6", "8", "10", "12"];
const PLUS_2XL = { "2XL": 200 };
const PLUS_2_3 = { "2XL": 200, "3XL": 400 };
const S_L = ["S", "M", "L"];
const S_XL = ["S", "M", "L", "XL"];
const XS_L = ["XS", "S", "M", "L"];
const KIDS_TALL = ["130", "140", "150", "160", "170", "180"];
const S_4XL = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"];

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
      id: "ash-wash-hoodie", slug: "ash-wash-hoodie", name: "Ash Wash Hoodie",
      audience: "men", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 7800, sizeUpcharges: PLUS_2XL,
      tagline: "Washed fleece, oversized hang.",
      description: "An oversized washed fleece hoodie with a kangaroo pocket. Soft fade through the body, with room for a chest or back print.",
      colors: [{ name: "Washed Slate", hex: "#686e7b" }, { name: "Bone", hex: "#e0d9d3" }, { name: "Heather Grey", hex: "#cecdd0" }, { name: "Ink", hex: "#3a3939" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["10.5 oz / 355 GSM fleece", "Oversized fit", "Kangaroo pocket", "Washed finish"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "RW0046", supplierSku: "RW0046-P001-V5", unitCost: 2299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "boxy-fleece-hoodie", slug: "boxy-fleece-hoodie", name: "Boxy Fleece Hoodie",
      audience: "men", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 6400, sizeUpcharges: PLUS_2XL,
      tagline: "Boxy cut, midweight fleece.",
      description: "A boxy oversized fleece hoodie with dropped shoulders. Clean panels for a studio mark on the chest or back.",
      colors: [{ name: "Navy", hex: "#344555" }, { name: "Ink", hex: "#1d1f1e" }, { name: "Bone", hex: "#f4eedc" }, { name: "Olive", hex: "#204136" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["10.2 oz / 345 GSM fleece", "Boxy oversized fit", "Kangaroo pocket", "Dropped shoulder"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "RW0041", supplierSku: "RW0041-P001-V4", unitCost: 1699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "washed-boxy-hoodie", slug: "washed-boxy-hoodie", name: "Washed Boxy Hoodie",
      audience: "men", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 8800, sizeUpcharges: PLUS_2XL,
      tagline: "Heavy washed fleece, boxy body.",
      description: "A boxy washed fleece hoodie with a roomy kangaroo pocket. The fade sits in the fabric, so a print still reads clean.",
      colors: [{ name: "Stone", hex: "#b1aea9" }, { name: "Ink", hex: "#222224" }, { name: "Sky", hex: "#93b8d6" }, { name: "Sage", hex: "#97c2ae" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["11.5 oz / 390 GSM fleece", "Boxy fit", "Washed finish", "Kangaroo pocket"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "UT0306", supplierSku: "UT0306-P001-V3", unitCost: 2899, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "quarter-zip-pullover", slug: "quarter-zip-pullover", name: "Quarter-Zip Pullover",
      audience: "men", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 8200, sizeUpcharges: PLUS_2XL,
      tagline: "Heavy knit, quarter zip.",
      description: "A dense knit pullover with a quarter zip and a mock rib collar. Built for a chest print and cooler months.",
      colors: [{ name: "Ink", hex: "#2b3030" }, { name: "Bone", hex: "#f5f0e9" }, { name: "Olive", hex: "#322f27" }, { name: "Slate", hex: "#292e2f" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["14.7 oz / 500 GSM knit", "Quarter zip", "Mock rib collar", "Raglan sleeve"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "UT0190", supplierSku: "UT0190-C001-V2", unitCost: 2499, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "everyday-pullover-hoodie", slug: "everyday-pullover-hoodie", name: "Everyday Pullover Hoodie",
      audience: "men", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 6400, sizeUpcharges: PLUS_2XL,
      tagline: "Midweight fleece, classic pullover.",
      description: "A straightforward pullover hoodie in midweight fleece. Kangaroo pocket, ribbed cuffs, and a clean chest for graphics.",
      colors: [{ name: "Navy", hex: "#1d252e" }, { name: "Ink", hex: "#181918" }, { name: "Bone", hex: "#f3f3f0" }, { name: "Heather Grey", hex: "#c3c3c1" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_2XL),
      specs: ["9.4 oz / 320 GSM fleece", "Classic pullover", "Kangaroo pocket", "Ribbed cuffs"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "UT0032", supplierSku: "UT0032-C001-V3", unitCost: 1699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "washed-barrel-sweats", slug: "washed-barrel-sweats", name: "Washed Barrel Sweats",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 8200, sizeUpcharges: PLUS_2XL,
      tagline: "Barrel leg, washed fleece.",
      description: "Washed fleece sweatpants with a barrel leg and a drawstring waist. Cut to pair with the washed hoodies.",
      colors: [{ name: "Stone", hex: "#b2b1ad" }, { name: "Ink", hex: "#222224" }, { name: "Sage", hex: "#97c2ae" }, { name: "Sky", hex: "#93b8d6" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["11.5 oz / 390 GSM fleece", "Barrel leg", "Drawstring waist", "Side pockets"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "UB0071", supplierSku: "UB0071-P001-V3", unitCost: 2499, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "faded-wide-sweats", slug: "faded-wide-sweats", name: "Faded Wide Sweats",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 8600, sizeUpcharges: PLUS_2XL,
      tagline: "Wide leg, faded fleece.",
      description: "Wide-leg fleece sweatpants with a faded wash. An easy hang from the hip, ready for a small mark.",
      colors: [{ name: "Citrus", hex: "#e9e99a" }, { name: "Ink", hex: "#232323" }, { name: "Sand", hex: "#8d704e" }, { name: "Navy", hex: "#364764" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["10.3 oz / 350 GSM fleece", "Wide leg", "Faded wash", "Drawstring waist"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "UB0044", supplierSku: "UB0044-P001-V2", unitCost: 2699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "double-waist-sweats", slug: "double-waist-sweats", name: "Double-Waist Sweats",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 9800, sizeUpcharges: PLUS_2XL,
      tagline: "Heavyweight fleece, double waistband.",
      description: "Heavyweight sweatpants with a double waistband and a straight hang. Dense enough to hold shape through the day.",
      colors: [{ name: "Navy", hex: "#363f50" }, { name: "Ink", hex: "#1d1d1f" }, { name: "Bone", hex: "#fafafa" }, { name: "Heather Grey", hex: "#cdcece" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["14.2 oz / 480 GSM fleece", "Double waistband", "Straight hang", "Side pockets"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "UB0096", supplierSku: "UB0096-C001-V2", unitCost: 3699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "mesh-studio-shorts", slug: "mesh-studio-shorts", name: "Mesh Studio Shorts",
      audience: "men", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 3600, sizeUpcharges: PLUS_2_3,
      tagline: "Mesh knit, drawstring waist.",
      description: "Lightweight mesh shorts with a drawstring waist. A warm-weather bottom for a small thigh or hip mark.",
      colors: [{ name: "Navy", hex: "#1c242b" }, { name: "Ink", hex: "#212121" }, { name: "Bone", hex: "#f5f4f9" }, { name: "Sky", hex: "#8cc0de" }], sizes: S_3XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_3XL),
      specs: ["4.3 oz / 145 GSM mesh", "Drawstring waist", "Mesh knit", "S-3XL"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "RK0044", supplierSku: "RK0044-P001-V3", unitCost: 699, sizeCostUpcharges: { "2XL": 200, "3XL": 300 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "raw-edge-studio-shorts", slug: "raw-edge-studio-shorts", name: "Raw-Edge Studio Shorts",
      audience: "men", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 7200, sizeUpcharges: PLUS_2XL,
      tagline: "Raw hem, faded cotton.",
      description: "Faded cotton shorts with a raw hem and a drawstring waist. Loose through the thigh.",
      colors: [{ name: "Navy", hex: "#293142" }, { name: "Ink", hex: "#0f0f11" }, { name: "Sand", hex: "#715f48" }, { name: "Olive", hex: "#404134" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["10.0 oz / 340 GSM", "Raw hem", "Drawstring waist", "Relaxed cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "UB0069", supplierSku: "UB0069-C001-V3", unitCost: 2299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "mock-neck-fleece-crew", slug: "mock-neck-fleece-crew", name: "Mock-Neck Fleece Crew",
      audience: "women", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 6400, sizeUpcharges: {},
      tagline: "Mock neck, midweight fleece.",
      description: "A women's mock-neck crew in midweight fleece. Close through the shoulder with a clean chest for a studio mark.",
      colors: [{ name: "Heather Grey", hex: "#c2c3c3" }, { name: "Ink", hex: "#2a2a2c" }, { name: "Bone", hex: "#f4f2f3" }, { name: "Navy", hex: "#2b343f" }], sizes: S_L,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_L),
      specs: ["10.3 oz / 350 GSM fleece", "Mock neck", "Womens cut", "S-L"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "WW0004", supplierSku: "WW0004-P001-V7", unitCost: 1699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "mineral-zip-hoodie", slug: "mineral-zip-hoodie", name: "Mineral Zip Hoodie",
      audience: "women", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 8600, sizeUpcharges: {},
      tagline: "Washed zip hoodie, cropped hang.",
      description: "A women's mineral-wash full-zip hoodie with a cropped hang and a kangaroo pocket. Soft fade, clean zipper line.",
      colors: [{ name: "Sky", hex: "#b0c2cc" }, { name: "Ink", hex: "#2c2c2c" }, { name: "Heather Grey", hex: "#a5a5a1" }, { name: "Blush", hex: "#ecb1bd" }], sizes: S_XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_XL),
      specs: ["10.6 oz / 360 GSM fleece", "Full zip", "Washed finish", "Womens cut"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "WT0326", supplierSku: "WT0326-C001-V2", unitCost: 2699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "mock-neck-studio-crew", slug: "mock-neck-studio-crew", name: "Mock Neck Studio Crew",
      audience: "women", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 7200, sizeUpcharges: {},
      tagline: "Mock neck, classic crew.",
      description: "A women's mock-neck crewneck. Rib at the collar and hem, with enough body for a chest print.",
      colors: [{ name: "Heather Grey", hex: "#cbcccb" }, { name: "Ink", hex: "#242424" }, { name: "Bone", hex: "#f0f0ee" }, { name: "Blush", hex: "#fdc7ce" }], sizes: S_L,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_L),
      specs: ["10.3 oz / 350 GSM fleece", "Mock neck", "Womens cut", "S-L"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "WT0211", supplierSku: "WT0211-P001-V4", unitCost: 1999, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "paneled-quarter-zip", slug: "paneled-quarter-zip", name: "Paneled Quarter-Zip",
      audience: "women", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 8600, sizeUpcharges: {},
      tagline: "Paneled quarter zip, numbered sizes.",
      description: "A women's paneled quarter-zip sweatshirt in numbered sizes. Athletic panels with a quiet studio finish.",
      colors: [{ name: "Olive", hex: "#4a4340" }, { name: "Ink", hex: "#191b1c" }, { name: "Sand", hex: "#d7d5c7" }, { name: "Blush", hex: "#c3a8a4" }], sizes: NUM_4_12,
      sizeGuide: guide("in", ["Chest width", "Body length"], fleeceRows, NUM_4_12),
      specs: ["9.4 oz / 320 GSM", "Quarter zip", "Paneled", "Sizes 4-12"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "WT0345", supplierSku: "WT0345-P001-V2", unitCost: 2699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "cropped-studio-hoodie", slug: "cropped-studio-hoodie", name: "Cropped Studio Hoodie",
      audience: "women", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 5200, sizeUpcharges: {},
      tagline: "Cropped pullover, midweight fleece.",
      description: "A women's cropped pullover hoodie. Hits above the hip, with a kangaroo pocket and a clean chest.",
      colors: [{ name: "Heather Grey", hex: "#cbcaca" }, { name: "Ink", hex: "#1c1b1e" }, { name: "Bone", hex: "#e9eae9" }, { name: "Stone", hex: "#cfcec7" }], sizes: S_XL,
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, S_XL),
      specs: ["9.1 oz / 310 GSM fleece", "Cropped pullover", "Kangaroo pocket", "Womens cut"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "WW0021", supplierSku: "WW0021-C001-V7", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "straight-fleece-sweats", slug: "straight-fleece-sweats", name: "Straight Fleece Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6400, sizeUpcharges: {},
      tagline: "Straight leg, midweight fleece.",
      description: "Women's straight-leg fleece sweatpants with a drawstring waist. Cut to sit with the mock-neck crews.",
      colors: [{ name: "Heather Grey", hex: "#bbbbbb" }, { name: "Ink", hex: "#131514" }, { name: "Bone", hex: "#f5f4f0" }, { name: "Blush", hex: "#f7c5d1" }], sizes: S_L,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_L),
      specs: ["10.3 oz / 350 GSM fleece", "Straight leg", "Drawstring waist", "Womens cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "WB0133", supplierSku: "WB0133-P001-V2", unitCost: 1699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "dotted-fleece-sweats", slug: "dotted-fleece-sweats", name: "Dotted Fleece Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 7200, sizeUpcharges: PLUS_2XL,
      tagline: "Dot print, drawstring fleece.",
      description: "Women's fleece sweatpants with a small dot print and a drawstring waist. Soft through the hip.",
      colors: [{ name: "Blush", hex: "#fad6d8" }, { name: "Ink", hex: "#212322" }, { name: "Bone", hex: "#f3f1ee" }, { name: "Heather Grey", hex: "#bdc1c2" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["8.8 oz / 300 GSM fleece", "Dot print", "Drawstring waist", "Womens cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "WB0141", supplierSku: "WB0141-P001-V2", unitCost: 2099, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "mineral-straight-sweats", slug: "mineral-straight-sweats", name: "Mineral Straight Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 8200, sizeUpcharges: {},
      tagline: "Washed straight leg.",
      description: "Women's mineral-wash straight sweatpants. Soft fade through the leg, elastic waist, side pockets.",
      colors: [{ name: "Sky", hex: "#a3b7c0" }, { name: "Ink", hex: "#2c2c2c" }, { name: "Heather Grey", hex: "#a5a5a1" }, { name: "Blush", hex: "#ecb1bd" }], sizes: S_XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_XL),
      specs: ["10.6 oz / 360 GSM", "Straight leg", "Washed finish", "Womens cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "WB0134", supplierSku: "WB0134-C001-V2", unitCost: 2499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "atelier-straight-sweats", slug: "atelier-straight-sweats", name: "Atelier Straight Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 5200, sizeUpcharges: {},
      tagline: "Straight leg, light fleece.",
      description: "Women's straight-leg sweatpants in a lighter fleece. An everyday bottom for a small studio mark.",
      colors: [{ name: "Heather Grey", hex: "#c6c6c6" }, { name: "Ink", hex: "#242426" }, { name: "Bone", hex: "#ecedee" }, { name: "Stone", hex: "#e9e8e2" }], sizes: XS_L,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, XS_L),
      specs: ["9.1 oz / 310 GSM", "Straight leg", "Womens cut", "XS-L"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "WK0009", supplierSku: "WK0009-C001-V2", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "atelier-joggers", slug: "atelier-joggers", name: "Atelier Joggers",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 5200, sizeUpcharges: {},
      tagline: "Tapered jogger, light fleece.",
      description: "Women's tapered joggers in a light fleece. Cuffed at the ankle with a drawstring waist.",
      colors: [{ name: "Bone", hex: "#dbdbd6" }, { name: "Ink", hex: "#1c191d" }, { name: "Heather Grey", hex: "#e5e5e3" }, { name: "Stone", hex: "#e8e7df" }], sizes: S_XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_XL),
      specs: ["9.1 oz / 310 GSM", "Tapered jogger", "Drawstring waist", "Womens cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "WK0010", supplierSku: "WK0010-C001-V2", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "studio-cotton-tee", slug: "studio-cotton-tee", name: "Studio Cotton Tee",
      audience: "unisex", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 3400, sizeUpcharges: PLUS_2_3,
      tagline: "Midweight cotton, everyday hang.",
      description: "A 260 GSM cotton tee with a relaxed hang. The everyday layer for studio graphics.",
      colors: [{ name: "Navy", hex: "#2e3045" }, { name: "Ink", hex: "#1a1a1a" }, { name: "Bone", hex: "#eaebeb" }, { name: "Heather Grey", hex: "#e7e7e9" }], sizes: S_3XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_3XL),
      specs: ["7.7 oz / 260 GSM", "100% cotton", "Relaxed fit", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back", "left-sleeve"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "RT0063", supplierSku: "RT0063-C001-V5", unitCost: 599, sizeCostUpcharges: { "2XL": 200, "3XL": 300 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "mineral-boxy-tee", slug: "mineral-boxy-tee", name: "Mineral Boxy Tee",
      audience: "unisex", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 4200, sizeUpcharges: PLUS_2XL,
      tagline: "Boxy cotton, mineral wash.",
      description: "A boxy cotton tee with a mineral wash. Dropped shoulder and a wide chest for a graphic.",
      colors: [{ name: "Heather Grey", hex: "#a5acb3" }, { name: "Ink", hex: "#363639" }, { name: "Sand", hex: "#e6d9c9" }, { name: "Sky", hex: "#add2ee" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_2XL),
      specs: ["8.1 oz / 275 GSM", "Boxy fit", "Mineral wash", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "RT0076", supplierSku: "RT0076-C001-V4", unitCost: 999, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "drop-shoulder-tee", slug: "drop-shoulder-tee", name: "Drop-Shoulder Tee",
      audience: "unisex", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 2800, sizeUpcharges: PLUS_2XL,
      tagline: "Loose cotton, dropped shoulder.",
      description: "A loose drop-shoulder tee in a lighter cotton. Easy through the body with a clean print area.",
      colors: [{ name: "Olive", hex: "#3f3e37" }, { name: "Ink", hex: "#26262a" }, { name: "Bone", hex: "#f3f4f5" }, { name: "Sand", hex: "#f7e7c3" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_2XL),
      specs: ["5.6 oz / 190 GSM", "Dropped shoulder", "Loose fit", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "R00131", supplierSku: "R00131-C001-V11", unitCost: 457, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "oversized-studio-tee", slug: "oversized-studio-tee", name: "Oversized Studio Tee",
      audience: "unisex", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 3800, sizeUpcharges: PLUS_2XL,
      tagline: "Heavy cotton, oversized.",
      description: "A 300 GSM oversized cotton tee. Substantial enough to hold a print without clinging.",
      colors: [{ name: "Sand", hex: "#47372f" }, { name: "Ink", hex: "#1b1b1b" }, { name: "Bone", hex: "#f1f1ef" }, { name: "Navy", hex: "#1d242d" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_2XL),
      specs: ["8.8 oz / 300 GSM", "Oversized fit", "Cotton jersey", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "RT0086", supplierSku: "RT0086-C001-V4", unitCost: 699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "seamless-studio-tee", slug: "seamless-studio-tee", name: "Seamless Studio Tee",
      audience: "unisex", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 2600, sizeUpcharges: PLUS_2_3,
      tagline: "Seamless sides, light cotton.",
      description: "A light cotton tee with seamless sides. Smooth through the torso for a front or back graphic.",
      colors: [{ name: "Slate", hex: "#565c5c" }, { name: "Ink", hex: "#191a1e" }, { name: "Bone", hex: "#efeeea" }, { name: "Sand", hex: "#ffe1cc" }], sizes: S_3XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_3XL),
      specs: ["5.9 oz / 200 GSM", "Seamless sides", "Cotton jersey", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "RU0001", supplierSku: "RU0001-C001-V12", unitCost: 399, sizeCostUpcharges: { "2XL": 200, "3XL": 300 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "studio-straight-sweats", slug: "studio-straight-sweats", name: "Studio Straight Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 5200, sizeUpcharges: PLUS_2_3,
      tagline: "Straight leg, midweight fleece.",
      description: "Straight-leg fleece sweatpants with a drawstring waist. An everyday bottom in a long size run.",
      colors: [{ name: "Heather Grey", hex: "#aaaba6" }, { name: "Ink", hex: "#161c20" }, { name: "Bone", hex: "#faf9f7" }, { name: "Stone", hex: "#ebebeb" }], sizes: S_4XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_4XL),
      specs: ["10.3 oz / 350 GSM fleece", "Straight leg", "Drawstring waist", "S-4XL"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "UB0085", supplierSku: "UB0085-C001-V2", unitCost: 1299, sizeCostUpcharges: { "2XL": 200, "3XL": 300 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "barrel-fleece-sweats", slug: "barrel-fleece-sweats", name: "Barrel Fleece Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6800, sizeUpcharges: PLUS_2XL,
      tagline: "Barrel leg, fleece.",
      description: "Barrel-leg fleece sweatpants with a relaxed hang. Pairs with the boxy hoodies.",
      colors: [{ name: "Navy", hex: "#2e414b" }, { name: "Ink", hex: "#1d1f1e" }, { name: "Bone", hex: "#f4eedc" }, { name: "Heather Grey", hex: "#c4c6c3" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["10.2 oz / 345 GSM fleece", "Barrel leg", "Drawstring waist", "Side pockets"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "UB0051", supplierSku: "UB0051-P001-V2", unitCost: 1999, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "foundry-straight-sweats", slug: "foundry-straight-sweats", name: "Foundry Straight Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 7200, sizeUpcharges: PLUS_2XL,
      tagline: "Heavyweight fleece, straight leg.",
      description: "A 430 GSM fleece sweatpant with a straight leg and a clean hem. Cut to pair with heavyweight tops.",
      colors: [{ name: "Sand", hex: "#b8b3a7" }, { name: "Ink", hex: "#212123" }, { name: "Bone", hex: "#ebebeb" }, { name: "Heather Grey", hex: "#c3c2c8" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["12.7 oz / 430 GSM fleece", "Straight leg", "Drawstring waist", "Side pockets"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "RK0011", supplierSku: "RK0011-C001-V2", unitCost: 2299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "plaid-waist-sweats", slug: "plaid-waist-sweats", name: "Plaid-Waist Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6800, sizeUpcharges: PLUS_2XL,
      tagline: "Barrel leg, contrast waist.",
      description: "Barrel-leg sweatpants with a contrast waistband. A structured bottom for a small mark at the hip.",
      colors: [{ name: "Heather Grey", hex: "#c4c5c2" }, { name: "Ink", hex: "#222222" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["10.3 oz / 350 GSM", "Barrel leg", "Contrast waistband", "Drawstring"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "RK0049", supplierSku: "RK0049-C001-V2", unitCost: 1999, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "piping-barrel-sweats", slug: "piping-barrel-sweats", name: "Piping Barrel Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 7200, sizeUpcharges: PLUS_2XL,
      tagline: "Barrel leg, side piping.",
      description: "Barrel-leg fleece sweatpants with a piped side seam. Athletic without looking loud.",
      colors: [{ name: "Navy", hex: "#323d4a" }, { name: "Ink", hex: "#1f2324" }, { name: "Bone", hex: "#f3f1f2" }, { name: "Wine", hex: "#4b2940" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["10.2 oz / 345 GSM fleece", "Barrel leg", "Side piping", "Drawstring waist"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "UB0076", supplierSku: "UB0076-C001-V2", unitCost: 2299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-tee", slug: "little-studio-tee", name: "Little Studio Tee",
      audience: "kids", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 2600, sizeUpcharges: {},
      tagline: "Soft cotton, sized by height.",
      description: "A midweight kids cotton tee. Sizes follow height in centimetres so the fit stays consistent as they grow.",
      colors: [{ name: "Sky", hex: "#b8daf4" }, { name: "Ink", hex: "#101010" }, { name: "Bone", hex: "#fafafa" }, { name: "Heather Grey", hex: "#c3c6c8" }], sizes: KIDS_HEIGHT,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_HEIGHT),
      specs: ["5.2 oz / 175 GSM", "Cotton jersey", "Height sizes", "Crew neck"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "KT0001", supplierSku: "KT0001-C001-V3", unitCost: 699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-washed-tee", slug: "little-washed-tee", name: "Little Washed Tee",
      audience: "kids", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 3200, sizeUpcharges: PLUS_2XL,
      tagline: "Washed cotton, kids graphic tee.",
      description: "A washed kids cotton tee with a lived-in finish. Room through the body for a front print.",
      colors: [{ name: "Slate", hex: "#47484e" }, { name: "Ink", hex: "#000000" }, { name: "Sand", hex: "#ebd7aa" }, { name: "Sky", hex: "#45c4e9" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, S_2XL),
      specs: ["8.0 oz / 270 GSM", "Washed cotton", "Crew neck", "S-2XL"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "R00355", supplierSku: "R00355-C001-V4", unitCost: 899, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-crew-tee", slug: "little-crew-tee", name: "Little Crew Tee",
      audience: "kids", kind: "top", category: "t-shirts", silhouette: "tee",
      price: 2200, sizeUpcharges: {},
      tagline: "Crew neck, height sizes.",
      description: "A kids crewneck tee in a light cotton. Shorter height run for younger sizes.",
      colors: [{ name: "Navy", hex: "#172031" }, { name: "Ink", hex: "#191919" }, { name: "Bone", hex: "#f3f3f3" }, { name: "Wine", hex: "#622630" }], sizes: KIDS_YOUNG,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_YOUNG),
      specs: ["5.3 oz / 180 GSM", "Crew neck", "Height sizes 110-150", "Kids cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "KT0009", supplierSku: "KT0009-C001-V2", unitCost: 399, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-hoodie", slug: "little-studio-hoodie", name: "Little Studio Hoodie",
      audience: "kids", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 5200, sizeUpcharges: {},
      tagline: "Kids fleece pullover.",
      description: "A kids fleece hoodie with a kangaroo pocket. Sized by height for a consistent hang.",
      colors: [{ name: "Heather Grey", hex: "#c8c8c8" }, { name: "Olive", hex: "#24462a" }, { name: "Navy", hex: "#1b222e" }], sizes: KIDS_TALL,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_TALL),
      specs: ["10.8 oz / 365 GSM fleece", "Kangaroo pocket", "Height sizes", "Kids cut"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "KW0002", supplierSku: "KW0002-P001-V2", unitCost: 1999, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-crew", slug: "little-studio-crew", name: "Little Studio Crew",
      audience: "kids", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 4800, sizeUpcharges: {},
      tagline: "Kids fleece crewneck.",
      description: "A kids fleece crewneck. Rib at the collar, cuffs and hem, with a clean chest for a graphic.",
      colors: [{ name: "Sand", hex: "#c9baa6" }, { name: "Ink", hex: "#1d1c21" }, { name: "Bone", hex: "#f1f0ec" }, { name: "Heather Grey", hex: "#d7d8d7" }], sizes: KIDS_TALL,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_TALL),
      specs: ["10.8 oz / 365 GSM fleece", "Crew neck", "Height sizes", "Kids cut"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "KW0001", supplierSku: "KW0001-C001-V2", unitCost: 1499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-washed-shorts", slug: "little-washed-shorts", name: "Little Washed Shorts",
      audience: "kids", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 4200, sizeUpcharges: PLUS_2XL,
      tagline: "Washed cotton kids short.",
      description: "Washed kids shorts with an elastic waist. A warm-weather bottom for a small mark.",
      colors: [{ name: "Sand", hex: "#c3b5a9" }, { name: "Ink", hex: "#0d0d0d" }, { name: "Blush", hex: "#ef7589" }, { name: "Sky", hex: "#5dbade" }], sizes: S_2XL,
      sizeGuide: guide("in", ["Waist", "Inseam"], pantRows, S_2XL),
      specs: ["8.6 oz / 290 GSM", "Washed cotton", "Elastic waist", "S-2XL"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "R00357", supplierSku: "R00357-C001-V6", unitCost: 1499, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-tape-sweats", slug: "little-tape-sweats", name: "Little Tape Sweats",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4200, sizeUpcharges: {},
      tagline: "Contrast tape, kids sweatpant.",
      description: "Kids sweatpants with contrast side tape. A sport-leaning bottom that still reads as a studio piece.",
      colors: [{ name: "Navy", hex: "#263554" }, { name: "Ink", hex: "#1f1f1f" }], sizes: KIDS_TALL,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_TALL),
      specs: ["8.3 oz / 280 GSM", "Contrast tape", "Height sizes", "Kids cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "KK0004", supplierSku: "KK0004-P001-V2", unitCost: 1699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-joggers", slug: "little-studio-joggers", name: "Little Studio Joggers",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4800, sizeUpcharges: {},
      tagline: "Kids fleece joggers.",
      description: "Kids fleece joggers with a tapered leg. Soft through the hip, cuffed at the ankle.",
      colors: [{ name: "Heather Grey", hex: "#bfbfba" }, { name: "Ink", hex: "#242424" }, { name: "Navy", hex: "#262d37" }], sizes: KIDS_TALL,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_TALL),
      specs: ["10.8 oz / 365 GSM fleece", "Tapered jogger", "Height sizes", "Kids cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "KK0003", supplierSku: "KK0003-C001-V2", unitCost: 1699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-straight-sweats", slug: "little-straight-sweats", name: "Little Straight Sweats",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4000, sizeUpcharges: {},
      tagline: "Straight leg, kids fleece.",
      description: "Kids straight-leg sweatpants. An everyday bottom sized by height.",
      colors: [{ name: "Sand", hex: "#9e7f5e" }, { name: "Ink", hex: "#1f1f1f" }, { name: "Heather Grey", hex: "#b5b4b9" }], sizes: KIDS_TALL,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_TALL),
      specs: ["8.0 oz / 270 GSM", "Straight leg", "Height sizes", "Kids cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "KK0002", supplierSku: "KK0002-C001-V2", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-shorts", slug: "little-studio-shorts", name: "Little Studio Shorts",
      audience: "kids", kind: "bottom", category: "shorts", silhouette: "shorts",
      price: 3200, sizeUpcharges: {},
      tagline: "French terry kids short.",
      description: "Kids French terry shorts with an elastic waist and a straight leg. The warm-weather bottom in the kids set.",
      colors: [{ name: "Ink", hex: "#151515" }, { name: "Heather Grey", hex: "#d0d0d0" }, { name: "Bone", hex: "#faf5e6" }, { name: "Navy", hex: "#272b43" }], sizes: KIDS_TALL,
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, KIDS_TALL),
      specs: ["7.4 oz / 250 GSM", "French terry", "Height sizes", "Kids cut"],
      care: "Machine wash cold. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "KK0001", supplierSku: "KK0001-C001-V2", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart on the supplier product page before bulk.",
    },
  }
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
  "tapstitch", "kk0001", "kk0002", "kk0003", "kk0004", "kt0001", "kt0009", "kw0001", "kw0002", "r00131", "r00355", "r00357", "rk0011", "rk0044", "rk0049", "rt0063", "rt0076", "rt0086", "ru0001", "rw0041", "rw0046", "ub0044", "ub0051", "ub0069", "ub0071", "ub0076", "ub0085", "ub0096", "ut0032", "ut0190", "ut0306", "wb0133", "wb0134", "wb0141", "wk0009", "wk0010", "wt0211", "wt0326", "wt0345", "ww0004", "ww0021", "essential cotton", "essential heavyweight", "essential kids", "p001-v3"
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

/**
 * Public catalog always includes the current featured SEED collection.
 * Blob records without audience/kind (or retired ids) are ignored so a stale
 * production store cannot hide the storefront. Valid saved products overlay
 * seed by id; extra valid products are kept.
 */
export function resolveCatalog(saved) {
  const seed = SEED.map((s) => s.product);
  const usable = (saved || []).filter(isStorefrontProduct);
  if (!usable.length) return sortProducts(seed);
  const byId = new Map(seed.map((p) => [p.id, p]));
  for (const p of usable) byId.set(p.id, p);
  return sortProducts([...byId.values()]);
}

export async function loadProducts() {
  return resolveCatalog(await listJSON("products/"));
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
