import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { MAX_PER_CATEGORY, SEASONAL_CATEGORY_IDS, SEED, assertPublicIsStudioNamed, featuredCatalogComplete, publicCatalogBody, resolveCatalog, toPublic, unitCost, unitPrice } from "../netlify/lib/apparel/catalog.mjs";
import { buildPacket } from "../netlify/lib/apparel/fulfillment.mjs";
import { evaluateDiscount } from "../netlify/lib/apparel/pricing.mjs";

test("public product serializer never includes supplier or cost fields", () => {
  for (const { product, supplier } of SEED) {
    const leaked = { ...product, ...supplier, wholesale: 1, supplierProductId: "SECRET-1" };
    const out = JSON.stringify(toPublic(leaked));
    for (const word of ["unitCost", "supplier", "SECRET-1", "wholesale", "variantSkus", "printCost"]) {
      assert.ok(!out.includes(word), `${product.id} leaked ${word}`);
    }
  }
});

test("size upcharges apply to retail price and cost", () => {
  const hoodie = SEED.find((s) => s.supplier.supplierProductId === "R00286" && s.product.audience === "unisex");
  assert.equal(unitPrice(hoodie.product, "2XL"), unitPrice(hoodie.product, "M") + 200);
  assert.equal(unitCost(hoodie.supplier, "2XL"), 1492 + 200);
  assert.equal(unitCost(null, "M"), null);
});

test("public catalog uses studio names only", () => {
  for (const { product, supplier } of SEED) {
    assert.deepEqual(assertPublicIsStudioNamed(product), []);
    const pub = JSON.stringify(toPublic(product));
    assert.ok(!pub.includes(supplier.supplierProductId), `${product.id} leaked supplier code`);
    assert.ok(!/essential/i.test(product.name), `${product.id} still uses a supplier-searchable name`);
  }
});

test("discount evaluation", () => {
  const base = { active: true, type: "percent", value: 10 };
  assert.equal(evaluateDiscount(base, 5000).amount, 500);
  assert.equal(evaluateDiscount({ ...base, type: "fixed", value: 9000 }, 5000).amount, 5000);
  assert.ok(evaluateDiscount({ ...base, active: false }, 5000).error);
  assert.ok(evaluateDiscount(null, 5000).error);
  assert.ok(evaluateDiscount({ ...base, expiresAt: "2000-01-01T00:00:00Z" }, 5000).error);
  assert.ok(evaluateDiscount({ ...base, minSubtotal: 10000 }, 5000).error);
  assert.ok(evaluateDiscount({ ...base, maxRedemptions: 2, redemptions: 2 }, 5000).error);
});

test("seed products include a local studio-named garment photo", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  for (const { product } of SEED) {
    const img = product.images?.[0];
    assert.ok(img && /^\/assets\/apparel\/[a-z0-9-]+\.jpe?g$/.test(img), `${product.id} missing local /assets/apparel photo`);
    assert.ok(statSync(join(root, img.slice(1))).isFile(), `${img} is not on disk`);
  }
});

const group = (audience, category) => SEED
  .filter((s) => s.product.audience === audience && s.product.category === category)
  .sort((a, b) => a.product.featuredRank - b.product.featuredRank);

test("heavyweight crewneck is the #1 sweatshirt for men, women and unisex", () => {
  for (const audience of ["men", "women", "unisex"]) {
    const [first] = group(audience, "sweatshirts");
    assert.equal(first.supplier.supplierProductId, "RW0029");
    assert.equal(first.product.name, "Heavyweight Studio Sweatshirt");
    assert.equal(first.product.featuredRank, 1);
  }
  const rw = group("unisex", "sweatshirts")[0].product;
  assert.equal(rw.colors[0].name, "Forest");
  const body = publicCatalogBody();
  const menDefault = body.products.filter((p) => p.audience === "men" && p.category === body.categories[0].id)
    .sort((a, b) => a.featuredRank - b.featuredRank);
  assert.equal(menDefault[0].name, "Heavyweight Studio Sweatshirt");
});

test("each audience has up to 20 ranked bestsellers per seasonal category", () => {
  const expected = {
    men: { sweatshirts: 20, hoodies: 20, "long-sleeve": 20, sweatpants: 20 },
    women: { sweatshirts: 20, hoodies: 20, "long-sleeve": 20, sweatpants: 20 },
    unisex: { sweatshirts: 20, hoodies: 20, "long-sleeve": 20, sweatpants: 20 },
    // Only real kids blanks are listed.
    kids: { sweatshirts: 1, hoodies: 1, "long-sleeve": 4, sweatpants: 4 },
  };
  for (const [audience, cats] of Object.entries(expected)) {
    for (const category of SEASONAL_CATEGORY_IDS) {
      const list = group(audience, category);
      assert.equal(list.length, cats[category], `${audience} ${category}`);
      assert.ok(list.length <= MAX_PER_CATEGORY);
      assert.deepEqual(list.map((s) => s.product.featuredRank), list.map((_, i) => i + 1), `${audience} ${category} ranks`);
      const blanks = list.map((s) => s.supplier.supplierProductId);
      assert.equal(new Set(blanks).size, blanks.length, `${audience} ${category} repeats a blank`);
    }
  }
  const ids = SEED.map((s) => s.product.id);
  assert.equal(new Set(ids).size, ids.length);
  const images = new Map();
  for (const { product, supplier } of SEED) {
    const prev = images.get(supplier.supplierProductId);
    if (prev) assert.equal(product.images[0], prev, `${supplier.supplierProductId} should reuse one photo`);
    images.set(supplier.supplierProductId, product.images[0]);
  }
});

test("catalog is seasonal: only hoodies, sweatshirts, long sleeves and sweatpants", () => {
  for (const { product } of SEED) {
    assert.ok(SEASONAL_CATEGORY_IDS.includes(product.category), `${product.id} is ${product.category}`);
    const silhouette = { sweatshirts: "crew", hoodies: "hoodie", "long-sleeve": "longsleeve", sweatpants: "pants" }[product.category];
    assert.equal(product.silhouette, silhouette);
    assert.equal(product.kind, product.category === "sweatpants" ? "bottom" : "top");
    assert.ok(!/\b(tee|t-shirt|shorts?|jacket|legging|tank|jeans?|polo)\b/i.test(product.name), `${product.id} name is off-season`);
    assert.ok(/^(Foundry|Atelier|Studio|Little|Heavyweight Studio) /.test(product.name), `${product.id} lacks a studio name`);
  }
  assert.deepEqual(publicCatalogBody().categories.map((c) => c.id), ["sweatshirts", "hoodies", "long-sleeve", "sweatpants", "custom"]);
});

test("kids lists only real kids blanks", () => {
  for (const { product, supplier } of SEED.filter((s) => s.product.audience === "kids")) {
    assert.ok(/^K/.test(supplier.supplierProductId), `${product.id} is not a kids blank`);
  }
});

test("resolveCatalog ignores stale blobs that lack audience or kind", () => {
  const stale = [
    { id: "studio-hoodie", name: "Studio Hoodie", category: "hoodies", featured: true, sortOrder: 0 },
    { id: "atelier-long-sleeve", name: "Atelier Long Sleeve", category: "long-sleeve", featured: true },
    { id: "foundry-crewneck", name: "Foundry Crewneck", category: "sweatshirts", featured: false },
    { id: "heavyweight-studio-sweatshirt", name: "Heavyweight Studio Sweatshirt", category: "sweatshirts", featured: true },
    { id: "little-studio-tee", name: "Little Studio Tee", category: "kids", featured: false },
    { id: "studio-cotton-tee", name: "Studio Cotton Tee", category: "t-shirts", featured: false },
    { id: "studio-heavyweight-tee", name: "Studio Heavyweight Tee", category: "t-shirts", featured: true },
  ];
  const list = resolveCatalog(stale);
  assert.equal(list.length, SEED.length);
  assert.ok(featuredCatalogComplete(list));
  assert.ok(list.every((p) => p.audience && p.kind && p.active));
  assert.ok(list.some((p) => p.id === "heavyweight-studio-sweatshirt"));
  assert.ok(!list.some((p) => p.id === "atelier-long-sleeve"));
  assert.equal(list.filter((p) => p.audience === "men" && p.category === "hoodies" && p.featured).length, 20);
  assert.equal(list.filter((p) => p.audience === "men" && p.category === "sweatpants" && p.featured).length, 20);
});

test("resolveCatalog keeps seed featured slots when blobs unpublish or strip fields", () => {
  const unpublished = SEED.map((s) => ({
    ...s.product,
    active: false,
    featured: false,
    featuredRank: 0,
    audience: "kids",
    kind: "bottom",
    category: "sweatpants",
  }));
  const list = resolveCatalog(unpublished);
  assert.ok(featuredCatalogComplete(list));
  assert.ok(list.every((p) => p.active && p.featured));
  assert.equal(list.filter((p) => p.audience === "men" && p.category === "sweatshirts" && p.featured).length, 20);
  assert.deepEqual(resolveCatalog(null).map((p) => p.id), list.map((p) => p.id));
});

test("static public catalog matches seed and stays studio-named", () => {
  const body = publicCatalogBody();
  assert.equal(body.products.length, SEED.length);
  assert.ok(featuredCatalogComplete(body.products));
  for (const product of body.products) {
    assert.deepEqual(assertPublicIsStudioNamed(product), []);
  }
  const disk = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "assets/apparel/catalog.json"), "utf8"));
  assert.equal(disk.products.length, SEED.length);
  assert.ok(featuredCatalogComplete(disk.products));
  assert.deepEqual(disk.products.map((p) => p.id).sort(), body.products.map((p) => p.id).sort());
  const text = JSON.stringify(disk).toLowerCase();
  for (const word of ["tapstitch", "unitcost", "supplier", "variantskus"]) {
    assert.ok(!text.includes(word), `static catalog leaked ${word}`);
  }
});

test("resolveCatalog overlays matching seed ids and keeps seed featured slots", () => {
  const hoodie = SEED.find((s) => s.product.id === "studio-oversized-hoodie").product;
  const extra = {
    id: "halyard-performance-hoodie", slug: "halyard-performance-hoodie", name: "Halyard Performance Hoodie",
    audience: "men", kind: "top", category: "hoodies", featured: true, featuredRank: 1, sortOrder: 0,
  };
  const list = resolveCatalog([
    { ...hoodie, name: "Edited Hoodie", price: 9900, featured: false, featuredRank: 99, audience: "kids", kind: "bottom", category: "sweatpants" },
    extra,
  ]);
  const edited = list.find((p) => p.id === "studio-oversized-hoodie");
  assert.equal(edited.name, "Edited Hoodie");
  assert.equal(edited.price, 9900);
  assert.equal(edited.featured, true);
  assert.equal(edited.featuredRank, 1);
  assert.equal(edited.audience, "unisex");
  assert.equal(edited.kind, "top");
  assert.equal(edited.category, "hoodies");
  assert.ok(!list.some((p) => p.id === "halyard-performance-hoodie"));
  assert.ok(list.some((p) => p.id === "studio-boxy-hoodie"));
  assert.equal(list.filter((p) => p.audience === "men" && p.category === "hoodies" && p.featured).length, 20);
});

test("supplier packet carries mapping and ship-to but no pricing", () => {
  const packet = buildPacket({
    number: "BF-1", customer: { name: "A", phone: "1" }, shippingName: "A B",
    shippingAddress: { line1: "1 Main", city: "Atlanta", state: "GA", postal_code: "30301", country: "US" },
    costSnapshot: [{ supplierProductId: "P1", supplierSku: "S1", color: "Ink", size: "M", qty: 2, unitCost: 1000 }],
  });
  assert.equal(packet.shipTo.city, "Atlanta");
  assert.deepEqual(packet.items[0], { supplierProductId: "P1", supplierSku: "S1", color: "Ink", size: "M", qty: 2 });
});

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SUPPLIER_TERMS = ["tapstitch", ...SEED.flatMap((s) => [s.supplier.supplierProductId, s.supplier.supplierSku, s.supplier.supplierTitle]).map((w) => w.toLowerCase())];

test("customer-served apparel files never mention the fulfillment partner or its SKUs", () => {
  const files = [
    "apparel.js", "apparel.css", "assets/apparel/catalog.json", "sitemap.xml", "robots.txt", "netlify.toml",
    ...readdirSync(join(ROOT, "apparel")).filter((f) => f.endsWith(".html")).map((f) => `apparel/${f}`),
    "apparel/admin/admin.js",
  ];
  for (const file of files) {
    const text = readFileSync(join(ROOT, file), "utf8").toLowerCase();
    for (const term of SUPPLIER_TERMS) assert.ok(!text.includes(term), `${file} mentions ${term}`);
  }
  for (const name of readdirSync(join(ROOT, "assets/apparel"))) {
    for (const term of SUPPLIER_TERMS) assert.ok(!name.toLowerCase().includes(term), `asset ${name} named after ${term}`);
  }
  for (const product of resolveCatalog([])) {
    const text = JSON.stringify(toPublic(product)).toLowerCase();
    for (const term of SUPPLIER_TERMS) assert.ok(!text.includes(term), `${product.id} public payload leaks ${term}`);
  }
});

test("apparel photos carry no metadata naming the fulfillment partner", () => {
  for (const name of readdirSync(join(ROOT, "assets/apparel")).filter((f) => /\.jpe?g$/.test(f))) {
    const bytes = readFileSync(join(ROOT, "assets/apparel", name));
    const text = bytes.toString("latin1").toLowerCase();
    assert.ok(!text.includes("tapstitch"), `${name} metadata mentions the fulfillment partner`);
    assert.ok(!text.includes("exif") && !text.includes("<x:xmpmeta") && !text.includes("icc_profile"), `${name} still has EXIF/XMP/ICC metadata`);
  }
});

test("netlify.toml blocks server code, tests and project files from the static publish", () => {
  const toml = readFileSync(join(ROOT, "netlify.toml"), "utf8");
  for (const path of ["/netlify/*", "/tests/*", "/node_modules/*", "/README.md", "/package.json"]) {
    const block = new RegExp(`from = "${path.replace(/[.*/]/g, "\\$&")}"\\s+to = "[^"]+"\\s+status = 404\\s+force = true`);
    assert.ok(block.test(toml), `${path} is not blocked`);
  }
});
