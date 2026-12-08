import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { SEED, assertPublicIsStudioNamed, featuredCatalogComplete, publicCatalogBody, resolveCatalog, toPublic, unitCost, unitPrice } from "../netlify/lib/apparel/catalog.mjs";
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
  const hoodie = SEED.find((s) => s.product.id === "studio-oversized-hoodie");
  assert.equal(unitPrice(hoodie.product, "M"), 4100);
  assert.equal(unitPrice(hoodie.product, "2XL"), 4300);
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

test("seed private SKUs follow the current most-popular seasonal blanks", () => {
  const skus = (audience, kind) => SEED
    .filter((s) => s.product.audience === audience && s.product.kind === kind)
    .sort((a, b) => a.product.featuredRank - b.product.featuredRank)
    .map((s) => s.supplier.supplierProductId);
  assert.deepEqual(skus("men", "top"), ["RT0061", "R00155", "MT0066", "RT0081", "RW0046"]);
  assert.deepEqual(skus("men", "bottom"), ["UB0076", "RU0077", "UB0089", "RK0033", "R00201"]);
  assert.deepEqual(skus("unisex", "top"), ["R00286", "RU0118", "R00368", "UT0044", "UT0316"]);
  assert.deepEqual(skus("unisex", "bottom"), ["UB0085", "UB0071", "UB0051", "RK0011", "RK0049"]);
  assert.deepEqual(skus("women", "top"), ["WW0004", "WT0226", "WT0326", "WT0211", "WT0345"]);
  assert.deepEqual(skus("women", "bottom"), ["WB0133", "WB0134", "WK0009", "WB0141", "WK0010"]);
  assert.deepEqual(skus("kids", "top"), ["KW0002", "KW0001", "KT0004", "KT0007", "KT0005"]);
  assert.deepEqual(skus("kids", "bottom"), ["KK0004", "KK0003", "KK0002", "KB0005"]);
  const all = SEED.map((s) => s.supplier.supplierProductId);
  assert.equal(new Set(all).size, all.length, "a blank appears more than once");
});

test("catalog is seasonal: only hoodies, sweatshirts, long sleeves and sweatpants", () => {
  for (const { product } of SEED) {
    if (product.kind === "top") {
      assert.ok(["hoodies", "sweatshirts", "long-sleeve"].includes(product.category), `${product.id} is not a seasonal top`);
      assert.ok(["hoodie", "crew", "longsleeve"].includes(product.silhouette), `${product.id} silhouette ${product.silhouette}`);
    } else {
      assert.equal(product.category, "sweatpants", `${product.id} is not sweatpants`);
      assert.equal(product.silhouette, "pants");
    }
    assert.ok(!/\b(tee|t-shirt|shorts?|jacket|legging|tank|jeans?|polo)\b/i.test(product.name), `${product.id} name is off-season`);
  }
  const ids = publicCatalogBody().categories.map((c) => c.id);
  assert.deepEqual(ids, ["long-sleeve", "sweatshirts", "hoodies", "sweatpants", "custom"]);
});

test("each audience has five featured tops and five featured bottoms", () => {
  const audiences = ["men", "women", "unisex", "kids"];
  for (const audience of audiences) {
    for (const kind of ["top", "bottom"]) {
      const slots = SEED.filter((s) => s.product.audience === audience && s.product.kind === kind && s.product.featured)
        .map((s) => s.product);
      // Only four genuine kids sweatpants exist in the seasonal range.
      const expected = audience === "kids" && kind === "bottom" ? 4 : 5;
      assert.equal(slots.length, expected, `${audience} ${kind} has ${slots.length} featured slots`);
      const ranks = slots.map((p) => p.featuredRank).sort((a, b) => a - b);
      assert.deepEqual(ranks, Array.from({ length: expected }, (_, i) => i + 1), `${audience} ${kind} ranks ${ranks}`);
    }
  }
  const ids = SEED.map((s) => s.product.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const { product } of SEED) {
    assert.ok(["men", "women", "unisex", "kids"].includes(product.audience), `${product.id} missing audience`);
    assert.ok(["top", "bottom"].includes(product.kind), `${product.id} missing kind`);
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
  assert.ok(list.some((p) => p.id === "studio-oversized-hoodie"));
  assert.ok(!list.some((p) => p.id === "atelier-long-sleeve"));
  const menTops = list.filter((p) => p.audience === "men" && p.kind === "top" && p.featured);
  const menBottoms = list.filter((p) => p.audience === "men" && p.kind === "bottom" && p.featured);
  assert.equal(menTops.length, 5);
  assert.equal(menBottoms.length, 5);
});

test("resolveCatalog keeps seed featured slots when blobs unpublish or strip fields", () => {
  const unpublished = SEED.map((s) => ({
    ...s.product,
    active: false,
    featured: false,
    featuredRank: 0,
    audience: "kids",
    kind: "bottom",
  }));
  const list = resolveCatalog(unpublished);
  assert.ok(featuredCatalogComplete(list));
  assert.ok(list.every((p) => p.active && p.featured));
  assert.equal(list.filter((p) => p.audience === "men" && p.kind === "top" && p.featured).length, 5);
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
    { ...hoodie, name: "Edited Hoodie", price: 9900, featured: false, featuredRank: 99, audience: "kids", kind: "bottom" },
    extra,
  ]);
  const edited = list.find((p) => p.id === "studio-oversized-hoodie");
  assert.equal(edited.name, "Edited Hoodie");
  assert.equal(edited.price, 9900);
  assert.equal(edited.featured, true);
  assert.equal(edited.featuredRank, 1);
  assert.equal(edited.audience, "unisex");
  assert.equal(edited.kind, "top");
  assert.ok(!list.some((p) => p.id === "halyard-performance-hoodie"));
  assert.ok(list.some((p) => p.id === "studio-boxy-hoodie"));
  assert.equal(list.filter((p) => p.audience === "men" && p.kind === "top" && p.featured).length, 5);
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
const SUPPLIER_TERMS = ["tapstitch", ...SEED.flatMap((s) => [s.supplier.supplierProductId, s.supplier.supplierSku]).map((w) => w.toLowerCase())];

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
