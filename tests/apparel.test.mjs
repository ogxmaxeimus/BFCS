import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { SEED, assertPublicIsStudioNamed, resolveCatalog, toPublic, unitCost, unitPrice } from "../netlify/lib/apparel/catalog.mjs";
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
  const hoodie = SEED.find((s) => s.product.id === "ash-wash-hoodie");
  assert.equal(unitPrice(hoodie.product, "M"), 7800);
  assert.equal(unitPrice(hoodie.product, "2XL"), 8000);
  assert.equal(unitCost(hoodie.supplier, "2XL"), 2299 + 200);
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
  ];
  const list = resolveCatalog(stale);
  assert.equal(list.length, SEED.length);
  assert.ok(list.every((p) => p.audience && p.kind));
  assert.ok(list.some((p) => p.id === "ash-wash-hoodie"));
  assert.ok(!list.some((p) => p.id === "atelier-long-sleeve"));
  const menTops = list.filter((p) => p.audience === "men" && p.kind === "top" && p.featured);
  const menBottoms = list.filter((p) => p.audience === "men" && p.kind === "bottom" && p.featured);
  assert.equal(menTops.length, 5);
  assert.equal(menBottoms.length, 5);
});

test("resolveCatalog overlays valid saved products on seed", () => {
  const hoodie = SEED.find((s) => s.product.id === "ash-wash-hoodie").product;
  const extra = {
    id: "studio-extra-tee", slug: "studio-extra-tee", name: "Studio Extra Tee",
    audience: "unisex", kind: "top", category: "t-shirts", featured: true, featuredRank: 6, sortOrder: 0,
  };
  const list = resolveCatalog([{ ...hoodie, name: "Edited Hoodie", price: 9900 }, extra]);
  assert.equal(list.find((p) => p.id === "ash-wash-hoodie").name, "Edited Hoodie");
  assert.equal(list.find((p) => p.id === "ash-wash-hoodie").price, 9900);
  assert.ok(list.some((p) => p.id === "studio-extra-tee"));
  assert.ok(list.some((p) => p.id === "boxy-fleece-hoodie"));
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
