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
  { id: "long-sleeve", name: "Long-Sleeve Shirts" },
  { id: "sweatshirts", name: "Sweatshirts" },
  { id: "hoodies", name: "Hoodies" },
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
      id: "foundry-crew-long-sleeve", slug: "foundry-crew-long-sleeve", name: "Foundry Crew Long Sleeve",
      audience: "men", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 2700, sizeUpcharges: { "2XL": 200 },
      tagline: "Crewneck long sleeve, midweight jersey.",
      description: "A midweight crewneck long sleeve with a clean chest and rib cuffs. An easy base layer for a studio mark.",
      colors: [{ name: "Ink", hex: "#21212d" }, { name: "Chalk", hex: "#e9e9e9" }, { name: "Heather Grey", hex: "#c5c5ca" }, { name: "Blush", hex: "#fbd5d2" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["8.3 oz / 280 GSM", "Crewneck", "Rib cuffs", "Regular fit"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "RT0061", supplierSku: "RT0061-C001-V4", unitCost: 999, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "foundry-training-long-sleeve", slug: "foundry-training-long-sleeve", name: "Foundry Training Long Sleeve",
      audience: "men", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 2500, sizeUpcharges: { "2XL": 200 },
      tagline: "Fitted long sleeve for cold training.",
      description: "A fitted long sleeve in a smooth stretch knit. Built to layer under fleece on cold mornings.",
      colors: [{ name: "Ink", hex: "#171717" }, { name: "Chalk", hex: "#f3f6fe" }, { name: "Fleck Grey", hex: "#b8b8b8" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["5.9 oz / 200 GSM", "Stretch knit", "Fitted", "Crewneck"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "R00155", supplierSku: "R00155-P001-V4", unitCost: 891, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "foundry-training-hoodie", slug: "foundry-training-hoodie", name: "Foundry Training Hoodie",
      audience: "men", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 3000, sizeUpcharges: { "2XL": 200 },
      tagline: "Lightweight pullover hoodie.",
      description: "A trim pullover hoodie in a lightweight knit. Layers easily and keeps a clean chest for a studio mark.",
      colors: [{ name: "Heather Grey", hex: "#787775" }, { name: "Ink", hex: "#242626" }, { name: "Chalk", hex: "#f8f7f3" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["6.9 oz / 235 GSM", "Lightweight knit", "Pullover hoodie", "Trim fit"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "MT0066", supplierSku: "MT0066-P001-V2", unitCost: 1099, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "foundry-henley-long-sleeve", slug: "foundry-henley-long-sleeve", name: "Foundry Henley Long Sleeve",
      audience: "men", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 3600, sizeUpcharges: { "2XL": 200 },
      tagline: "Button placket, heavy jersey.",
      description: "A long-sleeve henley in a heavy jersey with a short button placket. A cold-weather staple.",
      colors: [{ name: "Heather Grey", hex: "#898988" }, { name: "Linen", hex: "#eae5d3" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["8.3 oz / 280 GSM", "Henley placket", "Rib cuffs", "Regular fit"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "RT0081", supplierSku: "RT0081-O001-V2", unitCost: 1299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "foundry-washed-hoodie", slug: "foundry-washed-hoodie", name: "Foundry Washed Hoodie",
      audience: "men", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 6300, sizeUpcharges: { "2XL": 200 },
      tagline: "Washed fleece, oversized.",
      description: "An oversized fleece hoodie with a soft washed finish and kangaroo pocket. Room for a studio graphic front or back.",
      colors: [{ name: "Cobalt", hex: "#6a707d" }, { name: "Ink", hex: "#3a3939" }, { name: "Biscuit", hex: "#e0d9d3" }, { name: "Fog", hex: "#cecdd0" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.5 oz / 355 GSM", "Washed fleece", "Oversized fit", "Kangaroo pocket"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "RW0046", supplierSku: "RW0046-P001-V5", unitCost: 2299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "foundry-piping-sweats", slug: "foundry-piping-sweats", name: "Foundry Piping Sweats",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6300, sizeUpcharges: { "2XL": 200 },
      tagline: "Barrel leg with contrast piping.",
      description: "Fleece sweatpants with a curved barrel leg and contrast piping down the seam.",
      colors: [{ name: "Navy", hex: "#323e4c" }, { name: "Ink", hex: "#1f2324" }, { name: "Chalk", hex: "#f3f1f2" }, { name: "Plum", hex: "#4b2940" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.2 oz / 345 GSM", "Fleece", "Barrel leg", "Contrast piping"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "UB0076", supplierSku: "UB0076-C001-V2", unitCost: 2299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "foundry-fleece-joggers", slug: "foundry-fleece-joggers", name: "Foundry Fleece Joggers",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4900, sizeUpcharges: { "2XL": 200 },
      tagline: "Cuffed fleece joggers.",
      description: "Midweight fleece joggers with a drawstring waist and rib cuffs at the ankle.",
      colors: [{ name: "Ink", hex: "#2d2c31" }, { name: "Biscuit", hex: "#e2ded8" }, { name: "Fog", hex: "#ceccd4" }, { name: "Cobalt", hex: "#626a78" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.5 oz / 355 GSM", "Fleece", "Rib ankle cuffs", "Drawstring waist"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "RU0077", supplierSku: "RU0077-C001-V2", unitCost: 1799, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "foundry-raw-edge-sweats", slug: "foundry-raw-edge-sweats", name: "Foundry Raw-Edge Sweats",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6900, sizeUpcharges: { "2XL": 200 },
      tagline: "Heavy fleece, raw hem.",
      description: "Heavyweight washed fleece sweatpants with a raw-cut hem and a relaxed straight leg.",
      colors: [{ name: "Fog", hex: "#949492" }, { name: "Ink", hex: "#262626" }, { name: "Charcoal", hex: "#484944" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["12.4 oz / 420 GSM", "Heavyweight fleece", "Raw hem", "Relaxed leg"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "UB0089", supplierSku: "UB0089-C001-V2", unitCost: 2499, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "foundry-stitched-sweats", slug: "foundry-stitched-sweats", name: "Foundry Stitched Sweats",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 5500, sizeUpcharges: {},
      tagline: "Contrast stitching, straight leg.",
      description: "Straight-leg fleece sweatpants finished with contrast stitching and an elastic drawstring waist.",
      colors: [{ name: "Ink", hex: "#222224" }, { name: "Heather Grey", hex: "#cccdd1" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL"]),
      specs: ["10.3 oz / 350 GSM", "Fleece", "Contrast stitch", "Straight leg"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "RK0033", supplierSku: "RK0033-P001-V2", unitCost: 1999, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "foundry-heavy-joggers", slug: "foundry-heavy-joggers", name: "Foundry Heavy Joggers",
      audience: "men", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4500, sizeUpcharges: {},
      tagline: "Heavy fleece joggers.",
      description: "Heavy fleece joggers with a tapered leg and ribbed cuffs. Warm enough for the coldest months.",
      colors: [{ name: "Cream", hex: "#e5decd" }, { name: "Ink", hex: "#000000" }, { name: "Chalk", hex: "#fdfdfc" }, { name: "Heather Grey", hex: "#c5c4cb" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL"]),
      specs: ["10.2 oz / 345 GSM", "Heavy fleece", "Tapered leg", "Rib cuffs"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "R00201", supplierSku: "R00201-C001-V4", unitCost: 1650, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-mock-neck-crew", slug: "atelier-mock-neck-crew", name: "Atelier Mock Neck Crew",
      audience: "women", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 4700, sizeUpcharges: {},
      tagline: "Fleece crew with a mock neck.",
      description: "A fleece sweatshirt with a soft mock neck and dropped shoulders. A clean chest for a studio mark.",
      colors: [{ name: "Heather Grey", hex: "#c3c4c4" }, { name: "Ink", hex: "#2a2a2c" }, { name: "Chalk", hex: "#f4f2f3" }, { name: "Cream", hex: "#f3e7d6" }], sizes: ["S", "M", "L"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L"]),
      specs: ["10.3 oz / 350 GSM", "Fleece", "Mock neck", "Dropped shoulder"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "WW0004", supplierSku: "WW0004-P001-V7", unitCost: 1699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-raglan-long-sleeve", slug: "atelier-raglan-long-sleeve", name: "Atelier Raglan Long Sleeve",
      audience: "women", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 1900, sizeUpcharges: {},
      tagline: "Slim raglan long sleeve.",
      description: "A slim raglan long sleeve in a soft stretch jersey. Layers neatly under fleece.",
      colors: [{ name: "Oatmeal", hex: "#dedede" }, { name: "Ink", hex: "#252525" }, { name: "Chalk", hex: "#f4f4f2" }, { name: "Oat", hex: "#f7ecd8" }], sizes: ["S", "M", "L"],
      sizeGuide: guide("in", ["Chest width", "Body length"], teeRows, ["S", "M", "L"]),
      specs: ["6.8 oz / 230 GSM", "Stretch jersey", "Raglan sleeve", "Slim fit"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "WT0226", supplierSku: "WT0226-C001-V2", unitCost: 699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-zip-hoodie", slug: "atelier-zip-hoodie", name: "Atelier Zip Hoodie",
      audience: "women", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 7400, sizeUpcharges: {},
      tagline: "Mineral-washed full zip.",
      description: "A cropped full-zip fleece hoodie with a mineral-washed finish.",
      colors: [{ name: "Haze", hex: "#acc0cb" }, { name: "Ink", hex: "#2c2c2c" }, { name: "Fog", hex: "#a5a5a1" }, { name: "Blush", hex: "#ecb1bd" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L", "XL"]),
      specs: ["10.6 oz / 360 GSM", "Mineral-washed fleece", "Full zip", "Cropped fit"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "WT0326", supplierSku: "WT0326-C001-V2", unitCost: 2699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-tipped-mock-crew", slug: "atelier-tipped-mock-crew", name: "Atelier Tipped Mock Crew",
      audience: "women", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 5500, sizeUpcharges: {},
      tagline: "Mock neck with contrast tipping.",
      description: "A fleece mock-neck sweatshirt with contrast tipping at the collar, cuffs and hem.",
      colors: [{ name: "Heather Grey / Studio Red", hex: "#cbcbcb" }, { name: "Ink / Chalk", hex: "#242424" }, { name: "Chalk / Navy", hex: "#f0f0ee" }, { name: "Blush / Chalk", hex: "#fdc7ce" }], sizes: ["S", "M", "L"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L"]),
      specs: ["10.3 oz / 350 GSM", "Fleece", "Mock neck", "Contrast tipping"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "WT0211", supplierSku: "WT0211-P001-V4", unitCost: 1999, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-quarter-zip", slug: "atelier-quarter-zip", name: "Atelier Quarter Zip",
      audience: "women", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 7400, sizeUpcharges: {},
      tagline: "Paneled quarter-zip pullover.",
      description: "A paneled quarter-zip pullover in a smooth brushed knit with a stand collar.",
      colors: [{ name: "Espresso", hex: "#4d4542" }, { name: "Ink", hex: "#191b1c" }, { name: "Fog", hex: "#d7d5c7" }, { name: "Blush", hex: "#c3a8a4" }], sizes: ["4", "6", "8", "10", "12"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["4", "6", "8", "10", "12"]),
      specs: ["9.4 oz / 320 GSM", "Brushed knit", "Quarter zip", "Stand collar"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "WT0345", supplierSku: "WT0345-P001-V2", unitCost: 2699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-straight-sweats", slug: "atelier-straight-sweats", name: "Atelier Straight Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4700, sizeUpcharges: {},
      tagline: "Straight-leg fleece.",
      description: "Straight-leg fleece sweatpants with an elastic drawstring waist.",
      colors: [{ name: "Heather Grey", hex: "#bdbdbd" }, { name: "Ink", hex: "#131514" }, { name: "Chalk", hex: "#f5f4f0" }, { name: "Oat", hex: "#f8e7cb" }], sizes: ["S", "M", "L"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L"]),
      specs: ["10.3 oz / 350 GSM", "Fleece", "Straight leg", "Drawstring waist"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "WB0133", supplierSku: "WB0133-P001-V2", unitCost: 1699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-washed-sweats", slug: "atelier-washed-sweats", name: "Atelier Washed Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6900, sizeUpcharges: {},
      tagline: "Mineral-washed straight leg.",
      description: "Mineral-washed fleece sweatpants with a relaxed straight leg.",
      colors: [{ name: "Haze", hex: "#a7bac3" }, { name: "Ink", hex: "#2c2c2c" }, { name: "Fog", hex: "#a5a5a1" }, { name: "Blush", hex: "#ecb1bd" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL"]),
      specs: ["10.6 oz / 360 GSM", "Mineral-washed fleece", "Straight leg", "Drawstring waist"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "WB0134", supplierSku: "WB0134-C001-V2", unitCost: 2499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-easy-sweats", slug: "atelier-easy-sweats", name: "Atelier Easy Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 3600, sizeUpcharges: {},
      tagline: "Easy straight-leg sweats.",
      description: "Relaxed straight-leg sweatpants in a soft midweight fleece.",
      colors: [{ name: "Heather Grey", hex: "#c3c3c3" }, { name: "Ink", hex: "#242426" }, { name: "Chalk", hex: "#ecedef" }, { name: "Oatmeal", hex: "#e9e8e2" }], sizes: ["XS", "S", "M", "L"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["XS", "S", "M", "L"]),
      specs: ["9.1 oz / 310 GSM", "Midweight fleece", "Straight leg", "Elastic waist"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "WK0009", supplierSku: "WK0009-C001-V2", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-dot-sweats", slug: "atelier-dot-sweats", name: "Atelier Dot Sweats",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 5800, sizeUpcharges: { "2XL": 200 },
      tagline: "Dotted fleece, drawstring.",
      description: "Drawstring fleece sweatpants in an all-over dot texture with a wide straight leg.",
      colors: [{ name: "Blush", hex: "#fad6d8" }, { name: "Ink", hex: "#212322" }, { name: "Chalk", hex: "#f3f1ee" }, { name: "Linen", hex: "#f7edcc" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["8.8 oz / 300 GSM", "Fleece", "Dot texture", "Drawstring waist"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "WB0141", supplierSku: "WB0141-P001-V2", unitCost: 2099, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "atelier-joggers", slug: "atelier-joggers", name: "Atelier Joggers",
      audience: "women", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 3600, sizeUpcharges: {},
      tagline: "Cuffed fleece joggers.",
      description: "Fleece joggers with rib ankle cuffs and an elastic waist.",
      colors: [{ name: "Chalk", hex: "#ddded9" }, { name: "Ink", hex: "#1c191d" }, { name: "Oatmeal", hex: "#e8e7df" }, { name: "Heather Grey", hex: "#cdcdc6" }], sizes: ["S", "M", "L", "XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL"]),
      specs: ["9.1 oz / 310 GSM", "Midweight fleece", "Rib ankle cuffs", "Elastic waist"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "WK0010", supplierSku: "WK0010-C001-V2", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-oversized-hoodie", slug: "studio-oversized-hoodie", name: "Studio Oversized Hoodie",
      audience: "unisex", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 4100, sizeUpcharges: { "2XL": 200 },
      tagline: "Oversized fleece, kangaroo pocket.",
      description: "An oversized fleece hoodie with a kangaroo pocket and a clean chest. Room through the body for a studio mark.",
      colors: [{ name: "Navy", hex: "#273846" }, { name: "Ink", hex: "#000000" }, { name: "Chalk", hex: "#ffffff" }, { name: "Oatmeal", hex: "#ede9dd" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.3 oz / 350 GSM", "Fleece", "Oversized fit", "Kangaroo pocket"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "R00286", supplierSku: "R00286-C001-V16", unitCost: 1492, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-boxy-hoodie", slug: "studio-boxy-hoodie", name: "Studio Boxy Hoodie",
      audience: "unisex", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 5800, sizeUpcharges: { "2XL": 200 },
      tagline: "Boxy cut, midweight fleece.",
      description: "A boxy fleece hoodie with dropped shoulders. Clean panels for a studio mark on the chest or back.",
      colors: [{ name: "Heather Grey", hex: "#d5d6da" }, { name: "Ink", hex: "#141417" }, { name: "Cream", hex: "#fff1da" }, { name: "Lichen", hex: "#cbc3a1" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.3 oz / 350 GSM", "Fleece", "Boxy fit", "Dropped shoulder"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "RU0118", supplierSku: "RU0118-C001-V6", unitCost: 2099, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-fleece-crew", slug: "studio-fleece-crew", name: "Studio Fleece Crew",
      audience: "unisex", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 4600, sizeUpcharges: { "2XL": 200 },
      tagline: "Midweight fleece crewneck.",
      description: "A fleece crewneck with rib at the collar, cuffs and hem. A clean chest for a studio graphic.",
      colors: [{ name: "Oatmeal", hex: "#e8e4e1" }, { name: "Ink", hex: "#000000" }, { name: "Chalk", hex: "#ffffff" }, { name: "Heather Grey", hex: "#b8b5ba" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.3 oz / 350 GSM", "Fleece", "Crewneck", "Ribbed cuffs"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "R00368", supplierSku: "R00368-C001-V7", unitCost: 1657, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-boxy-crew", slug: "studio-boxy-crew", name: "Studio Boxy Crew",
      audience: "unisex", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 4100, sizeUpcharges: { "2XL": 200 },
      tagline: "Boxy fleece crewneck.",
      description: "A boxy fleece crewneck with dropped shoulders and a cropped hem.",
      colors: [{ name: "Navy", hex: "#2c353a" }, { name: "Ink", hex: "#1c1c1c" }, { name: "Heather Grey", hex: "#d6d5d0" }, { name: "Cocoa", hex: "#34221a" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.2 oz / 345 GSM", "Fleece", "Boxy fit", "Crewneck"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "UT0044", supplierSku: "UT0044-P001-V3", unitCost: 1499, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-piping-hoodie", slug: "studio-piping-hoodie", name: "Studio Piping Hoodie",
      audience: "unisex", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 7400, sizeUpcharges: { "2XL": 200 },
      tagline: "Oversized hoodie, contrast piping.",
      description: "An oversized fleece hoodie with contrast piping along the sleeves.",
      colors: [{ name: "Navy", hex: "#333d47" }, { name: "Ink", hex: "#1d2224" }, { name: "Chalk", hex: "#fafaf8" }, { name: "Plum", hex: "#49293c" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Chest width", "Body length", "Sleeve"], fleeceRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.2 oz / 345 GSM", "Fleece", "Oversized fit", "Contrast piping"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back", "left-sleeve", "right-sleeve"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "UT0316", supplierSku: "UT0316-C001-V2", unitCost: 2699, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-straight-sweats", slug: "studio-straight-sweats", name: "Studio Straight Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 3600, sizeUpcharges: { "2XL": 200, "3XL": 400, "4XL": 600 },
      tagline: "Straight-leg fleece sweats.",
      description: "Straight-leg fleece sweatpants with an elastic drawstring waist and side pockets.",
      colors: [{ name: "Heather Grey", hex: "#a8a9a4" }, { name: "Ink", hex: "#161c20" }, { name: "Chalk", hex: "#faf9f7" }, { name: "Oatmeal", hex: "#ebebeb" }], sizes: ["S", "M", "L", "XL", "2XL", "3XL", "4XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL", "2XL", "3XL", "4XL"]),
      specs: ["10.3 oz / 350 GSM", "Fleece", "Straight leg", "Side pockets"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "UB0085", supplierSku: "UB0085-C001-V2", unitCost: 1299, sizeCostUpcharges: { "2XL": 200, "3XL": 300, "4XL": 400 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-washed-barrel-sweats", slug: "studio-washed-barrel-sweats", name: "Studio Washed Barrel Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6900, sizeUpcharges: { "2XL": 200 },
      tagline: "Washed fleece, barrel leg.",
      description: "Heavy washed fleece sweatpants with a curved barrel leg.",
      colors: [{ name: "Fog", hex: "#b7b6b2" }, { name: "Ink", hex: "#222224" }, { name: "Mint", hex: "#97c2ae" }, { name: "Sky", hex: "#93b8d6" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["11.5 oz / 390 GSM", "Washed fleece", "Barrel leg", "Drawstring waist"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "UB0071", supplierSku: "UB0071-P001-V3", unitCost: 2499, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-barrel-sweats", slug: "studio-barrel-sweats", name: "Studio Barrel Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 5500, sizeUpcharges: { "2XL": 200 },
      tagline: "Curved barrel leg.",
      description: "Fleece sweatpants with a curved barrel leg that tapers at the ankle.",
      colors: [{ name: "Navy", hex: "#2e414b" }, { name: "Ink", hex: "#1d1f1e" }, { name: "Oat", hex: "#f4eedc" }, { name: "Lilac", hex: "#e8d1ed" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.2 oz / 345 GSM", "Fleece", "Barrel leg", "Drawstring waist"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "UB0051", supplierSku: "UB0051-P001-V2", unitCost: 1999, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-heavy-straight-sweats", slug: "studio-heavy-straight-sweats", name: "Studio Heavy Straight Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 6300, sizeUpcharges: { "2XL": 200 },
      tagline: "Heavyweight straight leg.",
      description: "Heavyweight fleece sweatpants with a roomy straight leg.",
      colors: [{ name: "Fog", hex: "#b8b3a8" }, { name: "Ink", hex: "#212123" }, { name: "Chalk", hex: "#ebebeb" }, { name: "Oatmeal", hex: "#e4e4e1" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["12.7 oz / 430 GSM", "Heavyweight fleece", "Straight leg", "Drawstring waist"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "RK0011", supplierSku: "RK0011-C001-V2", unitCost: 2299, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "studio-plaid-waist-sweats", slug: "studio-plaid-waist-sweats", name: "Studio Plaid Waist Sweats",
      audience: "unisex", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 5500, sizeUpcharges: { "2XL": 200 },
      tagline: "Barrel leg, plaid waistband.",
      description: "Barrel-leg fleece sweatpants with a contrast plaid waistband.",
      colors: [{ name: "Heather Grey", hex: "#c3c3c1" }, { name: "Ink", hex: "#222222" }], sizes: ["S", "M", "L", "XL", "2XL"],
      sizeGuide: guide("in", ["Waist (flat)", "Inseam"], pantRows, ["S", "M", "L", "XL", "2XL"]),
      specs: ["10.3 oz / 350 GSM", "Fleece", "Barrel leg", "Plaid waistband"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "RK0049", supplierSku: "RK0049-C001-V2", unitCost: 1999, sizeCostUpcharges: { "2XL": 200 },
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-hoodie", slug: "little-studio-hoodie", name: "Little Studio Hoodie",
      audience: "kids", kind: "top", category: "hoodies", silhouette: "hoodie",
      price: 5500, sizeUpcharges: {},
      tagline: "Kids fleece hoodie.",
      description: "A kids fleece pullover hoodie with a kangaroo pocket. Sized by height.",
      colors: [{ name: "Heather Grey", hex: "#c8c8c8" }, { name: "Pine", hex: "#24462a" }, { name: "Navy", hex: "#1b222e" }], sizes: ["130", "140", "150", "160", "170", "180"],
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, ["130", "140", "150", "160", "170", "180"]),
      specs: ["10.8 oz / 365 GSM", "Fleece", "Kangaroo pocket", "Height sizes"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "KW0002", supplierSku: "KW0002-P001-V2", unitCost: 1999, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-crew", slug: "little-studio-crew", name: "Little Studio Crew",
      audience: "kids", kind: "top", category: "sweatshirts", silhouette: "crew",
      price: 4100, sizeUpcharges: {},
      tagline: "Kids fleece crewneck.",
      description: "A kids fleece crewneck with rib cuffs and hem. Sized by height.",
      colors: [{ name: "Khaki", hex: "#c8b9a5" }, { name: "Ink", hex: "#1d1c21" }, { name: "Sand", hex: "#f1f0ec" }, { name: "Heather Grey", hex: "#d7d8d7" }], sizes: ["130", "140", "150", "160", "170", "180"],
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, ["130", "140", "150", "160", "170", "180"]),
      specs: ["10.8 oz / 365 GSM", "Fleece", "Crewneck", "Height sizes"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "KW0001", supplierSku: "KW0001-C001-V2", unitCost: 1499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-long-sleeve", slug: "little-studio-long-sleeve", name: "Little Studio Long Sleeve",
      audience: "kids", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 3000, sizeUpcharges: {},
      tagline: "Kids cotton long sleeve.",
      description: "A kids cotton long sleeve with a clean chest for a studio mark.",
      colors: [{ name: "Navy", hex: "#1c2739" }, { name: "Ink", hex: "#1b1a20" }, { name: "Chalk", hex: "#f1f1f1" }, { name: "Oat", hex: "#eae2cf" }], sizes: ["130", "140", "150", "160", "170", "180"],
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, ["130", "140", "150", "160", "170", "180"]),
      specs: ["5.9 oz / 200 GSM", "Cotton jersey", "Crewneck", "Height sizes"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "KT0004", supplierSku: "KT0004-C001-V2", unitCost: 1099, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "little-drop-long-sleeve", slug: "little-drop-long-sleeve", name: "Little Drop Long Sleeve",
      audience: "kids", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 3600, sizeUpcharges: {},
      tagline: "Drop-shoulder kids long sleeve.",
      description: "A relaxed drop-shoulder long sleeve for kids.",
      colors: [{ name: "Heather Grey", hex: "#c2c4c3" }, { name: "Ink", hex: "#181818" }, { name: "Chalk", hex: "#f0f0f0" }, { name: "Violet", hex: "#66566c" }], sizes: ["130", "140", "150", "160", "170"],
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, ["130", "140", "150", "160", "170"]),
      specs: ["6.5 oz / 220 GSM", "Cotton jersey", "Drop shoulder", "Height sizes"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "KT0007", supplierSku: "KT0007-C001-V2", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "little-stripe-long-sleeve", slug: "little-stripe-long-sleeve", name: "Little Stripe Long Sleeve",
      audience: "kids", kind: "top", category: "long-sleeve", silhouette: "longsleeve",
      price: 4100, sizeUpcharges: {},
      tagline: "Striped kids long sleeve.",
      description: "A striped kids long sleeve with a relaxed fit.",
      colors: [{ name: "Chalk / Navy", hex: "#c6c7c8" }, { name: "Navy / Chalk", hex: "#0f121e" }], sizes: ["130", "140", "150", "160", "170"],
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, ["130", "140", "150", "160", "170"]),
      specs: ["6.8 oz / 230 GSM", "Striped jersey", "Relaxed fit", "Height sizes"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front", "back"], featured: true, featuredRank: 5,
    },
    supplier: {
      supplierProductId: "KT0005", supplierSku: "KT0005-C001-V2", unitCost: 1499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "little-tape-sweats", slug: "little-tape-sweats", name: "Little Tape Sweats",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4700, sizeUpcharges: {},
      tagline: "Side-tape kids sweats.",
      description: "Kids sweatpants with contrast side tape and an elastic waist.",
      colors: [{ name: "Cobalt", hex: "#243352" }, { name: "Ink", hex: "#1f1f1f" }], sizes: ["130", "140", "150", "160", "170", "180"],
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, ["130", "140", "150", "160", "170", "180"]),
      specs: ["8.3 oz / 280 GSM", "Fleece", "Contrast side tape", "Height sizes"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 1,
    },
    supplier: {
      supplierProductId: "KK0004", supplierSku: "KK0004-P001-V2", unitCost: 1699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "little-studio-joggers", slug: "little-studio-joggers", name: "Little Studio Joggers",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4700, sizeUpcharges: {},
      tagline: "Kids fleece joggers.",
      description: "Kids fleece joggers with rib ankle cuffs.",
      colors: [{ name: "Heather Grey", hex: "#c1c1bc" }, { name: "Ink", hex: "#242424" }, { name: "Navy", hex: "#262d37" }], sizes: ["130", "140", "150", "160", "170", "180"],
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, ["130", "140", "150", "160", "170", "180"]),
      specs: ["10.8 oz / 365 GSM", "Fleece", "Rib ankle cuffs", "Height sizes"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 2,
    },
    supplier: {
      supplierProductId: "KK0003", supplierSku: "KK0003-C001-V2", unitCost: 1699, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "little-straight-sweats", slug: "little-straight-sweats", name: "Little Straight Sweats",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 3600, sizeUpcharges: {},
      tagline: "Straight leg, kids fleece.",
      description: "Kids straight-leg sweatpants. An everyday bottom sized by height.",
      colors: [{ name: "Umber", hex: "#987a59" }, { name: "Ink", hex: "#1f1f1f" }, { name: "Heather Grey", hex: "#b5b4b9" }], sizes: ["130", "140", "150", "160", "170", "180"],
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, ["130", "140", "150", "160", "170", "180"]),
      specs: ["8.0 oz / 270 GSM", "Fleece", "Straight leg", "Height sizes"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 3,
    },
    supplier: {
      supplierProductId: "KK0002", supplierSku: "KK0002-C001-V2", unitCost: 1299, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
    },
  },
  {
    product: {
      id: "little-wide-leg-sweats", slug: "little-wide-leg-sweats", name: "Little Wide-Leg Sweats",
      audience: "kids", kind: "bottom", category: "sweatpants", silhouette: "pants",
      price: 4100, sizeUpcharges: {},
      tagline: "Wide leg, kids fleece.",
      description: "Kids wide-leg sweatpants with an easy hang. Sized by height.",
      colors: [{ name: "Charcoal", hex: "#555450" }, { name: "Heather Grey", hex: "#c5c7ce" }, { name: "Navy", hex: "#23252c" }], sizes: ["130", "140", "150", "160", "170"],
      sizeGuide: guide("in", ["Height", "Approx. age"], kidsRows, ["130", "140", "150", "160", "170"]),
      specs: ["7.7 oz / 260 GSM", "Fleece", "Wide leg", "Height sizes"],
      care: "Machine wash cold, inside out. Tumble dry low.", placements: ["front"], featured: true, featuredRank: 4,
    },
    supplier: {
      supplierProductId: "KB0005", supplierSku: "KB0005-P001-V2", unitCost: 1499, sizeCostUpcharges: {},
      notes: "Official blank title withheld from storefront. Confirm size chart with the fulfillment partner before bulk.",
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
  "tapstitch", "kb0005", "kk0001", "kk0002", "kk0003", "kk0004", "kt0001", "kt0004", "kt0005", "kt0007", "kt0009",
  "kw0001", "kw0002", "mb0028", "mt0066", "r00131", "r00155", "r00201", "r00286", "r00355", "r00357", "r00368",
  "rk0001", "rk0011", "rk0033", "rk0044", "rk0049", "rt0061", "rt0063", "rt0076", "rt0081", "rt0086", "ru0001",
  "ru0077", "ru0118", "rw0041", "rw0046", "ub0031", "ub0044", "ub0051", "ub0052", "ub0053", "ub0069", "ub0071",
  "ub0076", "ub0084", "ub0085", "ub0089", "ub0096", "ut0032", "ut0044", "ut0190", "ut0306", "ut0316", "wb0133",
  "wb0134", "wb0141", "wk0009", "wk0010", "wt0211", "wt0226", "wt0326", "wt0345", "ww0004", "ww0021", "essential",
  "snow wash", "fleeced", "oversize fleeced", "hugepod", "bluetale", "files.", "x-oss-process", "quick-dry",
  "jogged sweatpants", "yoga sweatshirt", "performance pullover", "p001-v", "c001-v", "o001-v"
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

const featuredCount = (list, audience, kind) =>
  list.filter((p) => p && p.active !== false && p.featured && p.audience === audience && p.kind === kind).length;

/** True when every audience/kind group has at least as many featured garments as SEED (five, or fewer where the seasonal range is short). */
export function featuredCatalogComplete(list) {
  if (!Array.isArray(list) || list.length < SEED.length) return false;
  const seed = SEED.map((s) => s.product);
  return AUDIENCE_IDS.every((audience) => KIND_IDS.every((kind) =>
    featuredCount(list, audience, kind) >= Math.min(5, featuredCount(seed, audience, kind))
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
