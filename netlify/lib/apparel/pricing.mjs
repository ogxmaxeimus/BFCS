import { loadProducts, loadSupplier, unitCost, unitPrice } from "./catalog.mjs";
import { HttpError, cleanText } from "./http.mjs";
import { getJSON, getSettings } from "./store.mjs";

const MAX_LINES = 25;
const MAX_QTY = 50;

export function evaluateDiscount(discount, subtotal) {
  if (!discount || !discount.active) return { amount: 0, error: "This code is not valid." };
  const now = Date.now();
  if (discount.startsAt && now < Date.parse(discount.startsAt)) return { amount: 0, error: "This code is not active yet." };
  if (discount.expiresAt && now > Date.parse(discount.expiresAt)) return { amount: 0, error: "This code has expired." };
  if (discount.maxRedemptions && (discount.redemptions || 0) >= discount.maxRedemptions) {
    return { amount: 0, error: "This code is no longer available." };
  }
  if (discount.minSubtotal && subtotal < discount.minSubtotal) {
    return { amount: 0, error: `Requires a subtotal of $${(discount.minSubtotal / 100).toFixed(2)}.` };
  }
  const amount = discount.type === "percent"
    ? Math.round((subtotal * Math.min(100, Math.max(0, discount.value))) / 100)
    : Math.min(subtotal, Math.max(0, Math.round(discount.value)));
  return { amount };
}

/**
 * Re-prices a cart from scratch using stored catalog data. Client-sent prices are ignored.
 * Returns public totals plus a private `costs` array for the order record.
 */
export async function priceCart(rawItems, rawCode) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) throw new HttpError(400, "Your bag is empty.");
  if (rawItems.length > MAX_LINES) throw new HttpError(400, "Too many items in one order.");

  const products = new Map((await loadProducts()).map((p) => [p.id, p]));
  const lines = [];
  const costs = [];
  const merged = new Map();

  for (const raw of rawItems) {
    const product = products.get(String(raw?.productId || ""));
    if (!product || !product.active) throw new HttpError(400, "An item in your bag is no longer available.");
    const color = product.colors.find((c) => c.name === raw.color);
    if (!color) throw new HttpError(400, `Please choose an available color for ${product.name}.`);
    if (!product.sizes.includes(raw.size)) throw new HttpError(400, `Please choose an available size for ${product.name}.`);
    const qty = Number.parseInt(raw.qty, 10);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) throw new HttpError(400, "Quantities must be between 1 and 50.");

    const key = `${product.id}|${color.name}|${raw.size}`;
    if (merged.has(key)) {
      merged.get(key).qty = Math.min(MAX_QTY, merged.get(key).qty + qty);
      continue;
    }
    const line = {
      productId: product.id, slug: product.slug, name: product.name, color: color.name,
      size: raw.size, qty, unitPrice: unitPrice(product, raw.size),
      silhouette: product.silhouette, hex: color.hex,
      image: (color.images && color.images[0]) || product.images?.[0] || null,
    };
    merged.set(key, line);
    lines.push(line);
  }

  for (const line of lines) {
    line.lineTotal = line.unitPrice * line.qty;
    const supplier = await loadSupplier(line.productId);
    costs.push({
      productId: line.productId, color: line.color, size: line.size, qty: line.qty,
      supplierProductId: supplier?.supplierProductId || "",
      supplierSku: supplier?.variantSkus?.[`${line.color}/${line.size}`] || supplier?.supplierSku || "",
      unitCost: unitCost(supplier, line.size),
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  let discount = { code: null, amount: 0, error: null };
  const code = cleanText(rawCode, 40).toUpperCase();
  if (code) {
    const record = await getJSON(`discounts/${code}`);
    const result = evaluateDiscount(record, subtotal);
    discount = { code: result.error ? null : code, amount: result.amount, error: result.error || null };
  }

  const settings = await getSettings();
  const afterDiscount = subtotal - discount.amount;
  const shipping = settings.freeShippingOver && afterDiscount >= settings.freeShippingOver ? 0 : settings.shippingFlat;

  return {
    lines, subtotal, discount, shipping, total: afterDiscount + shipping,
    freeShippingOver: settings.freeShippingOver, costs,
  };
}
