import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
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
  const hoodie = SEED.find((s) => s.product.id === "oversized-fleece-hoodie");
  assert.equal(unitPrice(hoodie.product, "M"), 5600);
  assert.equal(unitPrice(hoodie.product, "2XL"), 5800);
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

test("seed private SKUs follow the current collection bestsellers", () => {
  const skus = (audience, kind) => SEED
    .filter((s) => s.product.audience === audience && s.product.kind === kind)
    .sort((a, b) => a.product.featuredRank - b.product.featuredRank)
    .map((s) => s.supplier.supplierProductId);
  assert.deepEqual(skus("men", "top"), ["R00286", "RU0118", "R00368", "UT0044", "UT0316"]);
  assert.deepEqual(skus("men", "bottom"), ["UB0085", "UB0051", "UB0071", "RK0044", "MB0028"]);
  assert.deepEqual(skus("unisex", "top"), ["R00286", "RU0118", "R00368", "UT0044", "UT0316"]);
  assert.deepEqual(skus("unisex", "bottom"), ["UB0052", "UB0084", "UB0053", "UB0031", "RK0001"]);
  assert.deepEqual(skus("women", "top"), ["WW0004", "WT0326", "WT0211", "WT0345", "WW0021"]);
  assert.deepEqual(skus("women", "bottom"), ["WB0133", "WB0141", "WB0134", "WK0009", "WK0010"]);
  assert.deepEqual(skus("kids", "top"), ["KT0001", "R00355", "KT0009", "KW0002", "KW0001"]);
  assert.deepEqual(skus("kids", "bottom"), ["R00357", "KK0004", "KK0003", "KK0002", "KB0005"]);
});

test("unisex featured bottoms are the five specified shorts", () => {
  const bottoms = SEED
    .filter((s) => s.product.audience === "unisex" && s.product.kind === "bottom")
    .sort((a, b) => a.product.featuredRank - b.product.featuredRank)
    .map((s) => s.product);
  assert.deepEqual(bottoms.map((p) => p.name), [
    "Drawstring Studio Shorts", "Raw-Edge Heavy Shorts", "Washed Fleece Shorts",
    "Washed Cotton Shorts", "Atelier Cotton Shorts",
  ]);
  assert.ok(bottoms.every((p) => p.category === "shorts" && p.silhouette === "shorts"));
  const tops = SEED
    .filter((s) => s.product.audience === "unisex" && s.product.kind === "top")
    .sort((a, b) => a.product.featuredRank - b.product.featuredRank)
    .map((s) => s.product);
  assert.deepEqual(tops.map((p) => p.category), ["hoodies", "hoodies", "sweatshirts", "sweatshirts", "hoodies"]);
  const publicCatalog = resolveCatalog([]);
  const featuredUnisex = publicCatalog.filter((p) => p.audience === "unisex" && p.featured);
  assert.equal(featuredUnisex.filter((p) => p.kind === "top").length, 5);
  assert.equal(featuredUnisex.filter((p) => p.kind === "bottom").length, 5);
});

test("each audience has five featured tops and five featured bottoms", () => {
  const audiences = ["men", "women", "unisex", "kids"];
  for (const audience of audiences) {
    for (const kind of ["top", "bottom"]) {
      const slots = SEED.filter((s) => s.product.audience === audience && s.product.kind === kind && s.product.featured)
        .map((s) => s.product);
      assert.equal(slots.length, 5, `${audience} ${kind} has ${slots.length} featured slots`);
      const ranks = slots.map((p) => p.featuredRank).sort((a, b) => a - b);
      assert.deepEqual(ranks, [1, 2, 3, 4, 5], `${audience} ${kind} ranks ${ranks}`);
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
  assert.ok(list.some((p) => p.id === "oversized-fleece-hoodie"));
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
  assert.equal(body.products.length, 40);
  assert.ok(featuredCatalogComplete(body.products));
  for (const product of body.products) {
    assert.deepEqual(assertPublicIsStudioNamed(product), []);
  }
  const disk = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "assets/apparel/catalog.json"), "utf8"));
  assert.equal(disk.products.length, 40);
  assert.ok(featuredCatalogComplete(disk.products));
  assert.deepEqual(disk.products.map((p) => p.id).sort(), body.products.map((p) => p.id).sort());
  const text = JSON.stringify(disk).toLowerCase();
  for (const word of ["tapstitch", "unitcost", "supplier", "variantskus"]) {
    assert.ok(!text.includes(word), `static catalog leaked ${word}`);
  }
});

test("resolveCatalog overlays matching seed ids and keeps seed featured slots", () => {
  const hoodie = SEED.find((s) => s.product.id === "oversized-fleece-hoodie").product;
  const extra = {
    id: "halyard-performance-hoodie", slug: "halyard-performance-hoodie", name: "Halyard Performance Hoodie",
    audience: "men", kind: "top", category: "hoodies", featured: true, featuredRank: 1, sortOrder: 0,
  };
  const list = resolveCatalog([
    { ...hoodie, name: "Edited Hoodie", price: 9900, featured: false, featuredRank: 99, audience: "kids", kind: "bottom" },
    extra,
  ]);
  const edited = list.find((p) => p.id === "oversized-fleece-hoodie");
  assert.equal(edited.name, "Edited Hoodie");
  assert.equal(edited.price, 9900);
  assert.equal(edited.featured, true);
  assert.equal(edited.featuredRank, 1);
  assert.equal(edited.audience, "men");
  assert.equal(edited.kind, "top");
  assert.ok(!list.some((p) => p.id === "halyard-performance-hoodie"));
  assert.ok(list.some((p) => p.id === "boxy-fleece-hoodie"));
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
