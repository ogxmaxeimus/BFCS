import { AUDIENCE_IDS, AUDIENCES, CATEGORIES, CATEGORY_IDS, KIND_IDS, KINDS, PLACEMENTS, RETIRED_PRODUCT_IDS, SEED, SILHOUETTES, unitCost, unitPrice } from "../lib/apparel/catalog.mjs";
import { requireAdmin } from "../lib/apparel/auth.mjs";
import { activeProvider, buildPacket, providerStatuses, releaseLock, submitOnce } from "../lib/apparel/fulfillment.mjs";
import { HttpError, cleanText, fail, handleError, isEmail, json, readJson } from "../lib/apparel/http.mjs";
import { artwork, del, getJSON, getSettings, listJSON, media, setJSON } from "../lib/apparel/store.mjs";
import { BRAND, getStripe, stripeConfigured } from "../lib/apparel/stripe.mjs";

const ORDER_STATUSES = ["pending_payment", "paid", "in_production", "shipped", "delivered", "canceled", "refunded", "expired", "payment_failed"];
const QUOTE_STATUSES = ["new", "reviewing", "quoted", "invoiced", "paid", "in_production", "shipped", "declined"];
const cents = (v) => Math.max(0, Math.round(Number(v) || 0));
const now = () => new Date().toISOString();

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

function isPublicImageUrl(u) {
  return typeof u === "string" && (
    /^\/api\/apparel\/media\//.test(u) ||
    /^https:\/\//.test(u) ||
    /^\/assets\/apparel\/[a-z0-9-]+\.(jpe?g|png|webp)$/.test(u)
  );
}

function sanitizeProduct(p) {
  const name = cleanText(p.name, 120);
  if (!name) throw new HttpError(400, "Product name is required.");
  if (!CATEGORY_IDS.includes(p.category)) throw new HttpError(400, "Choose a valid category.");
  const id = slugify(p.id || name);
  const sizes = (p.sizes || []).map((s) => cleanText(s, 20)).filter(Boolean);
  const colors = (p.colors || []).map((c) => ({
    name: cleanText(c.name, 40),
    hex: /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#1e1e1e",
    images: (c.images || []).filter(isPublicImageUrl).slice(0, 12),
  })).filter((c) => c.name);
  if (!sizes.length) throw new HttpError(400, "Add at least one size.");
  if (!colors.length) throw new HttpError(400, "Add at least one color.");
  const upcharges = {};
  for (const [k, v] of Object.entries(p.sizeUpcharges || {})) if (sizes.includes(k) && cents(v)) upcharges[k] = cents(v);
  const guide = p.sizeGuide && typeof p.sizeGuide === "object" ? {
    unit: cleanText(p.sizeGuide.unit, 10) || "in",
    columns: (p.sizeGuide.columns || []).map((c) => cleanText(c, 40)).slice(0, 6),
    rows: Object.fromEntries(Object.entries(p.sizeGuide.rows || {}).filter(([k]) => sizes.includes(k))
      .map(([k, v]) => [k, (Array.isArray(v) ? v : []).map((x) => cleanText(x, 30)).slice(0, 6)])),
  } : null;
  return {
    id, slug: slugify(p.slug || id), name,
    audience: AUDIENCE_IDS.includes(p.audience) ? p.audience : "unisex",
    kind: KIND_IDS.includes(p.kind) ? p.kind : (p.category === "shorts" || p.category === "sweatpants" ? "bottom" : "top"),
    category: p.category,
    silhouette: SILHOUETTES.includes(p.silhouette) ? p.silhouette : "tee",
    tagline: cleanText(p.tagline, 160),
    description: cleanText(p.description, 3000),
    price: cents(p.price),
    sizeUpcharges: upcharges,
    colors, sizes, sizeGuide: guide,
    specs: (p.specs || []).map((s) => cleanText(s, 160)).filter(Boolean).slice(0, 20),
    care: cleanText(p.care, 400),
    images: (p.images || []).filter(isPublicImageUrl).slice(0, 12),
    placements: (p.placements || []).filter((x) => PLACEMENTS.includes(x)),
    featured: Boolean(p.featured),
    featuredRank: Number.parseInt(p.featuredRank, 10) || 0,
    customizable: Boolean(p.customizable),
    active: Boolean(p.active),
    placeholder: Boolean(p.placeholder),
    sortOrder: Number.parseInt(p.sortOrder, 10) || 0,
    updatedAt: now(),
  };
}

function sanitizeSupplier(s = {}) {
  const variantSkus = {};
  for (const [k, v] of Object.entries(s.variantSkus || {})) {
    const val = cleanText(v, 120);
    if (val) variantSkus[cleanText(k, 80)] = val;
  }
  const sizeCostUpcharges = {};
  for (const [k, v] of Object.entries(s.sizeCostUpcharges || {})) if (cents(v)) sizeCostUpcharges[cleanText(k, 20)] = cents(v);
  return {
    supplierName: cleanText(s.supplierName, 80),
    supplierProductId: cleanText(s.supplierProductId, 120),
    supplierSku: cleanText(s.supplierSku, 120),
    supplierUrl: /^https:\/\//.test(s.supplierUrl || "") ? cleanText(s.supplierUrl, 400) : "",
    variantSkus,
    unitCost: cents(s.unitCost),
    sizeCostUpcharges,
    printCost: cents(s.printCost),
    notes: cleanText(s.notes, 2000),
  };
}

function withMargins(product, supplier) {
  const bySize = product.sizes.map((size) => {
    const price = unitPrice(product, size);
    const cost = unitCost(supplier, size);
    return { size, price, cost, profit: cost == null ? null : price - cost, margin: cost == null || !price ? null : (price - cost) / price };
  });
  return { product, supplier, margins: bySize };
}

async function products(req, rest) {
  if (req.method === "GET") {
    let list = await listJSON("products/");
    const usingSeed = !list.length;
    const rows = usingSeed
      ? SEED.map((s) => withMargins(s.product, s.supplier))
      : await Promise.all(list.map(async (p) => withMargins(p, await getJSON(`supplier/${p.id}`))));
    return json(200, { ok: true, usingSeed, audiences: AUDIENCES, kinds: KINDS, categories: CATEGORIES, placements: PLACEMENTS, silhouettes: SILHOUETTES, products: rows });
  }
  if (req.method === "POST" && rest[0] === "seed") {
    for (const s of SEED) {
      await setJSON(`products/${s.product.id}`, { ...s.product, updatedAt: now() });
      await setJSON(`supplier/${s.product.id}`, s.supplier);
    }
    for (const id of RETIRED_PRODUCT_IDS) {
      await del(`products/${id}`);
      await del(`supplier/${id}`);
    }
    return json(200, { ok: true });
  }
  if (req.method === "POST") {
    const body = await readJson(req, 256 * 1024);
    const product = sanitizeProduct(body.product || {});
    const existing = (await listJSON("products/")).find((p) => p.slug === product.slug && p.id !== product.id);
    if (existing) throw new HttpError(409, "Another product already uses that URL slug.");
    if (body.previousId && body.previousId !== product.id) {
      await del(`products/${body.previousId}`);
      await del(`supplier/${body.previousId}`);
    }
    await setJSON(`products/${product.id}`, product);
    await setJSON(`supplier/${product.id}`, sanitizeSupplier(body.supplier));
    return json(200, { ok: true, product });
  }
  if (req.method === "DELETE" && rest[0]) {
    await del(`products/${rest[0]}`);
    await del(`supplier/${rest[0]}`);
    return json(200, { ok: true });
  }
  throw new HttpError(405, "Method not allowed");
}

async function uploadMedia(req) {
  const type = (req.headers.get("content-type") || "").split(";")[0];
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[type];
  if (!ext) throw new HttpError(415, "Use JPG, PNG or WebP.");
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (!bytes.length || bytes.length > 4.5 * 1024 * 1024) throw new HttpError(413, "Images must be under 4.5 MB.");
  const key = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  await media().set(key, bytes, { metadata: { contentType: type } });
  return json(200, { ok: true, url: `/api/apparel/media/${key}` });
}

async function orders(req, rest) {
  if (req.method === "GET" && !rest[0]) {
    const list = (await listJSON("orders/")).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return json(200, { ok: true, orders: list.map((o) => ({ ...o, packet: buildPacket(o) })), provider: activeProvider().status() });
  }
  const order = await getJSON(`orders/${rest[0]}`);
  if (!order) throw new HttpError(404, "Order not found.");

  if (req.method === "PATCH") {
    const b = await readJson(req);
    if (b.status && b.status !== order.status) {
      if (!ORDER_STATUSES.includes(b.status)) throw new HttpError(400, "Invalid status.");
      order.history.push({ at: now(), event: `Status: ${order.status} → ${b.status}` });
      order.status = b.status;
    }
    if (Array.isArray(b.tracking)) {
      order.fulfillment.tracking = b.tracking.map((t) => ({
        carrier: cleanText(t.carrier, 40), number: cleanText(t.number, 80),
        url: /^https:\/\//.test(t.url || "") ? cleanText(t.url, 400) : "",
      })).filter((t) => t.number);
    }
    if (b.supplierReference !== undefined) order.fulfillment.reference = cleanText(b.supplierReference, 120);
    if (b.notes !== undefined) order.notes = cleanText(b.notes, 4000);
    await setJSON(`orders/${order.id}`, order);
    return json(200, { ok: true, order });
  }
  if (req.method === "POST" && rest[1] === "fulfill") {
    const b = await readJson(req);
    const result = await submitOnce(order, { reference: cleanText(b.reference, 120) });
    order.fulfillment = {
      ...order.fulfillment, status: "submitted", provider: result.provider,
      reference: result.reference || order.fulfillment.reference || "", submittedAt: now(),
    };
    if (order.status === "paid") order.status = "in_production";
    order.history.push({ at: now(), event: `Submitted for fulfillment (${result.provider})` });
    await setJSON(`orders/${order.id}`, order);
    return json(200, { ok: true, order, packet: result.packet });
  }
  if (req.method === "POST" && rest[1] === "reset-fulfillment") {
    await releaseLock(order.id);
    order.fulfillment = { ...order.fulfillment, status: "unsubmitted", submittedAt: null };
    order.history.push({ at: now(), event: "Fulfillment submission reset" });
    await setJSON(`orders/${order.id}`, order);
    return json(200, { ok: true, order });
  }
  throw new HttpError(405, "Method not allowed");
}

async function quotes(req, rest) {
  if (req.method === "GET" && !rest[0]) {
    const list = (await listJSON("quotes/")).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return json(200, { ok: true, quotes: list });
  }
  const quote = await getJSON(`quotes/${rest[0]}`);
  if (!quote) throw new HttpError(404, "Quote not found.");

  if (req.method === "PATCH") {
    const b = await readJson(req);
    if (b.status && b.status !== quote.status) {
      if (!QUOTE_STATUSES.includes(b.status)) throw new HttpError(400, "Invalid status.");
      quote.history.push({ at: now(), event: `Status: ${quote.status} → ${b.status}` });
      quote.status = b.status;
    }
    if (b.notes !== undefined) quote.notes = cleanText(b.notes, 4000);
    await setJSON(`quotes/${quote.id}`, quote);
    return json(200, { ok: true, quote });
  }

  if (req.method === "POST" && rest[1] === "invoice") {
    if (quote.invoice?.id && quote.invoice.status !== "void") throw new HttpError(409, "An invoice already exists for this quote.");
    const b = await readJson(req);
    const lines = (b.lines || []).map((l) => ({ description: cleanText(l.description, 200), amount: cents(l.amount) }))
      .filter((l) => l.description && l.amount > 0);
    if (!lines.length) throw new HttpError(400, "Add at least one invoice line.");
    const days = Math.min(60, Math.max(1, Number.parseInt(b.daysUntilDue, 10) || 14));
    if (!isEmail(quote.customer.email)) throw new HttpError(400, "Quote has no valid email.");

    const stripe = getStripe();
    const existing = await stripe.customers.list({ email: quote.customer.email, limit: 1 });
    const customer = existing.data[0] || await stripe.customers.create({
      email: quote.customer.email, name: quote.customer.organization || quote.customer.name,
      phone: quote.customer.phone || undefined, metadata: { source: "apparel-quote" },
    });
    const invoice = await stripe.invoices.create({
      customer: customer.id, collection_method: "send_invoice", days_until_due: days,
      description: `${BRAND} — custom apparel quote ${quote.number}`,
      metadata: { quote_id: quote.id, quote_number: quote.number },
      pending_invoice_items_behavior: "exclude",
    }, { idempotencyKey: `invoice-${quote.id}-${quote.invoice?.attempt || 0}` });
    for (const l of lines) {
      await stripe.invoiceItems.create({ customer: customer.id, invoice: invoice.id, amount: l.amount, currency: "usd", description: l.description });
    }
    const finalized = await stripe.invoices.finalizeInvoice(invoice.id);
    if (b.send !== false) await stripe.invoices.sendInvoice(invoice.id);

    quote.invoice = {
      id: finalized.id, number: finalized.number, url: finalized.hosted_invoice_url, amount: finalized.amount_due,
      status: "open", lines, attempt: (quote.invoice?.attempt || 0) + 1, createdAt: now(),
    };
    quote.status = "invoiced";
    quote.history.push({ at: now(), event: `Invoice ${finalized.number || finalized.id} created` });
    await setJSON(`quotes/${quote.id}`, quote);
    return json(200, { ok: true, quote });
  }
  throw new HttpError(405, "Method not allowed");
}

async function downloadArtwork(req) {
  const key = new URL(req.url).searchParams.get("key") || "";
  if (!/^qt_[a-z0-9]+\/[0-9a-f-]+\.[a-z]+$/.test(key)) throw new HttpError(404, "Not found.");
  const entry = await artwork().getWithMetadata(key, { type: "arrayBuffer" });
  if (!entry) throw new HttpError(404, "Not found.");
  const name = String(entry.metadata?.name || "artwork").replace(/"/g, "");
  return new Response(entry.data, {
    headers: {
      "Content-Type": entry.metadata?.contentType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}

async function discounts(req, rest) {
  if (req.method === "GET") return json(200, { ok: true, discounts: await listJSON("discounts/") });
  if (req.method === "POST") {
    const b = await readJson(req);
    const code = cleanText(b.code, 40).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (code.length < 3) throw new HttpError(400, "Codes need at least 3 letters or numbers.");
    const type = b.type === "percent" ? "percent" : "fixed";
    const value = type === "percent" ? Math.min(100, Math.max(1, Number(b.value) || 0)) : cents(b.value);
    if (!value) throw new HttpError(400, "Enter a discount value.");
    const prev = await getJSON(`discounts/${code}`);
    const d = {
      code, type, value, active: Boolean(b.active),
      minSubtotal: cents(b.minSubtotal), maxRedemptions: Number.parseInt(b.maxRedemptions, 10) || 0,
      startsAt: b.startsAt || null, expiresAt: b.expiresAt || null,
      redemptions: prev?.redemptions || 0, createdAt: prev?.createdAt || now(), updatedAt: now(),
    };
    await setJSON(`discounts/${code}`, d);
    return json(200, { ok: true, discount: d });
  }
  if (req.method === "DELETE" && rest[0]) {
    await del(`discounts/${rest[0].toUpperCase()}`);
    return json(200, { ok: true });
  }
  throw new HttpError(405, "Method not allowed");
}

async function settings(req) {
  if (req.method === "GET") return json(200, { ok: true, settings: await getSettings() });
  if (req.method === "PUT") {
    const b = await readJson(req);
    const s = { shippingFlat: cents(b.shippingFlat), freeShippingOver: cents(b.freeShippingOver), shippingCountries: ["US"] };
    await setJSON("settings/store", s);
    return json(200, { ok: true, settings: s });
  }
  throw new HttpError(405, "Method not allowed");
}

function status() {
  return json(200, {
    ok: true,
    integrations: {
      stripeCheckout: stripeConfigured(),
      stripeWebhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
      automaticTax: process.env.STRIPE_AUTOMATIC_TAX === "true",
      fulfillment: activeProvider().status(),
      providers: providerStatuses(),
    },
  });
}

export default async (req) => {
  try {
    requireAdmin(req);
    const [section, ...rest] = new URL(req.url).pathname.replace(/^\/api\/apparel\/admin\/?/, "").split("/").filter(Boolean);
    switch (section) {
      case "status": return status();
      case "products": return await products(req, rest);
      case "media": if (req.method === "POST") return await uploadMedia(req); break;
      case "orders": return await orders(req, rest);
      case "quotes": return await quotes(req, rest);
      case "artwork": return await downloadArtwork(req);
      case "discounts": return await discounts(req, rest);
      case "settings": return await settings(req);
      default: break;
    }
    return fail(404, "Not found");
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: "/api/apparel/admin/*" };
