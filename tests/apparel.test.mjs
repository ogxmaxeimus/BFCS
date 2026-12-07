import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { SEED, assertPublicIsStudioNamed, toPublic, unitCost, unitPrice } from "../netlify/lib/apparel/catalog.mjs";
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
  const hoodie = SEED.find((s) => s.product.id === "studio-hoodie");
  assert.equal(unitPrice(hoodie.product, "M"), 7800);
  assert.equal(unitPrice(hoodie.product, "2XL"), 8000);
  assert.equal(unitCost(hoodie.supplier, "2XL"), 2299 + 250);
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

test("supplier packet carries mapping and ship-to but no pricing", () => {
  const packet = buildPacket({
    number: "BF-1", customer: { name: "A", phone: "1" }, shippingName: "A B",
    shippingAddress: { line1: "1 Main", city: "Atlanta", state: "GA", postal_code: "30301", country: "US" },
    costSnapshot: [{ supplierProductId: "P1", supplierSku: "S1", color: "Ink", size: "M", qty: 2, unitCost: 1000 }],
  });
  assert.equal(packet.shipTo.city, "Atlanta");
  assert.deepEqual(packet.items[0], { supplierProductId: "P1", supplierSku: "S1", color: "Ink", size: "M", qty: 2 });
});
