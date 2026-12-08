/* Apparel admin — all data is loaded from authenticated /api/apparel/admin endpoints. */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const usd = (c) => (c == null ? "—" : `$${(c / 100).toFixed(2)}`);
  const toCents = (v) => Math.round((parseFloat(String(v).replace(/[^0-9.]/g, "")) || 0) * 100);
  const dollars = (c) => (c ? (c / 100).toFixed(2) : "");
  const pct = (m) => (m == null ? "—" : `${Math.round(m * 100)}%`);
  const when = (iso) => (iso ? new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "");
  const view = $("[data-admin-view]");

  async function api(path, opts = {}) {
    const res = await fetch(`/api/apparel/admin/${path}`, {
      credentials: "same-origin",
      ...opts,
      headers: { ...(typeof opts.body === "string" ? { "Content-Type": "application/json" } : {}), ...(opts.headers || {}) },
    });
    if (res.status === 401) {
      location.assign("/ownership");
      throw new Error("Please sign in.");
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }
  const send = (path, method, body) => api(path, { method, body: JSON.stringify(body || {}) });

  function toast(msg, bad) {
    const t = document.createElement("div");
    t.className = `admin-toast${bad ? " is-bad" : ""}`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3600);
  }
  async function guard(fn) {
    try { await fn(); } catch (e) { toast(e.message, true); }
  }

  /* ---------- Status ---------- */
  async function loadStatus() {
    const { integrations: i } = await api("status");
    const pill = (ok, label, note) => `<span class="admin-pill ${ok ? "is-ok" : "is-off"}" title="${esc(note || "")}">${ok ? "●" : "○"} ${esc(label)}</span>`;
    $("[data-admin-status]").innerHTML = [
      pill(i.stripeCheckout, i.stripeCheckout ? "Stripe checkout live" : "Stripe checkout not configured (STRIPE_SECRET_KEY)"),
      pill(i.stripeWebhook, i.stripeWebhook ? "Stripe webhook configured" : "Webhook secret missing (STRIPE_WEBHOOK_SECRET)"),
      pill(i.automaticTax, i.automaticTax ? "Stripe Tax on" : "Stripe Tax off"),
      pill(i.fulfillment.configured, `Fulfillment: ${i.fulfillment.label}${i.fulfillment.automated ? "" : " (manual)"}`, i.fulfillment.note),
    ].join("");
  }

  /* ---------- Orders ---------- */
  const ORDER_STATUSES = ["pending_payment", "paid", "in_production", "shipped", "delivered", "canceled", "refunded", "expired", "payment_failed"];
  const label = (s) => s.replace(/_/g, " ");

  async function renderOrders() {
    const { orders, provider } = await api("orders");
    const visible = orders.filter((o) => o.status !== "pending_payment" && o.status !== "expired");
    const hidden = orders.length - visible.length;
    view.innerHTML = `
      <div class="admin-bar"><h2>Orders</h2><label class="admin-inline"><input type="checkbox" data-show-pending /> Show abandoned checkouts (${hidden})</label></div>
      <p class="apparel-fine">${esc(provider.note)}</p>
      <div class="admin-list" data-order-list></div>`;
    const list = $("[data-order-list]");
    const draw = (rows) => {
      list.innerHTML = rows.length ? rows.map(orderCard).join("") : `<p class="apparel-empty">No orders yet.</p>`;
    };
    draw(visible);
    $("[data-show-pending]").addEventListener("change", (e) => draw(e.target.checked ? orders : visible));
    list.addEventListener("click", (e) => guard(() => orderAction(e, orders)));
  }

  function orderCard(o) {
    const cost = (o.costSnapshot || []).reduce((s, c) => s + (c.unitCost || 0) * c.qty, 0);
    const missingCost = (o.costSnapshot || []).some((c) => c.unitCost == null);
    const revenue = o.subtotal - (o.discount || 0);
    const a = o.shippingAddress || {};
    const t = o.fulfillment?.tracking?.[0] || {};
    return `
    <details class="admin-card" data-order="${esc(o.id)}">
      <summary>
        <strong>${esc(o.number)}</strong>
        <span class="admin-status-tag s-${esc(o.status)}">${esc(label(o.status))}</span>
        <span>${esc(o.customer?.name || o.customer?.email || "—")}</span>
        <span>${usd(o.total)}</span>
        <span class="admin-muted">${esc(when(o.createdAt))}</span>
      </summary>
      <div class="admin-card-body">
        <div class="admin-cols">
          <div>
            <h3>Items</h3>
            <table class="admin-table"><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Cost</th><th>Partner ID / SKU</th></tr></thead><tbody>
            ${o.items.map((l, i) => { const c = o.costSnapshot?.[i] || {}; return `<tr><td>${esc(l.name)}<br /><small>${esc(l.color)} / ${esc(l.size)}</small></td><td>${l.qty}</td><td>${usd(l.unitPrice)}</td><td>${usd(c.unitCost)}</td><td><small>${esc(c.supplierProductId || "not mapped")}<br />${esc(c.supplierSku || "")}</small></td></tr>`; }).join("")}
            </tbody></table>
            <dl class="admin-dl">
              <div><dt>Merchandise (after discount)</dt><dd>${usd(revenue)}</dd></div>
              <div><dt>Shipping charged</dt><dd>${usd(o.shipping)}</dd></div>
              <div><dt>Tax</dt><dd>${usd(o.tax)}</dd></div>
              <div><dt>Partner cost${missingCost ? " (incomplete)" : ""}</dt><dd>${usd(cost)}</dd></div>
              <div><dt>Gross profit (excl. shipping, fees)</dt><dd>${usd(revenue - cost)}</dd></div>
              ${o.discountCode ? `<div><dt>Discount code</dt><dd>${esc(o.discountCode)}</dd></div>` : ""}
            </dl>
          </div>
          <div>
            <h3>Customer</h3>
            <p>${esc(o.customer?.name || "")}<br />${esc(o.customer?.email || "")}<br />${esc(o.customer?.phone || "")}</p>
            <h3>Ship to</h3>
            <p>${esc(o.shippingName || "")}<br />${esc(a.line1 || "")} ${esc(a.line2 || "")}<br />${esc(a.city || "")} ${esc(a.state || "")} ${esc(a.postal_code || "")} ${esc(a.country || "")}</p>
            ${o.stripe?.paymentIntent ? `<p class="admin-muted">Stripe payment: ${esc(o.stripe.paymentIntent)}</p>` : ""}
          </div>
        </div>

        <div class="admin-form-grid">
          <label>Status<select name="status">${ORDER_STATUSES.map((s) => `<option value="${s}" ${s === o.status ? "selected" : ""}>${label(s)}</option>`).join("")}</select></label>
          <label>Carrier<input name="carrier" value="${esc(t.carrier || "")}" placeholder="USPS, UPS…" /></label>
          <label>Tracking number<input name="trackingNumber" value="${esc(t.number || "")}" /></label>
          <label>Tracking URL<input name="trackingUrl" value="${esc(t.url || "")}" placeholder="https://" /></label>
          <label>Fulfillment partner order reference<input name="supplierReference" value="${esc(o.fulfillment?.reference || "")}" /></label>
          <label class="span-2">Internal notes<textarea name="notes" rows="2">${esc(o.notes || "")}</textarea></label>
        </div>
        <div class="admin-actions"><button class="btn btn-primary" data-save-order>Save</button></div>

        <h3>Fulfillment &middot; <span class="admin-muted">${esc(o.fulfillment?.status || "unsubmitted")}${o.fulfillment?.submittedAt ? ` ${esc(when(o.fulfillment.submittedAt))}` : ""}</span></h3>
        <pre class="admin-pre" data-packet>${esc(JSON.stringify(o.packet, null, 2))}</pre>
        <div class="admin-actions">
          <button class="btn btn-ghost" data-copy-packet>Copy fulfillment packet</button>
          ${o.fulfillment?.status === "submitted"
            ? `<button class="btn btn-ghost" data-reset-fulfillment>Reset submission</button>`
            : `<button class="btn btn-primary" data-fulfill ${["paid", "in_production"].includes(o.status) ? "" : "disabled"}>Mark submitted to fulfillment partner</button>`}
        </div>
        <details class="admin-history"><summary>History</summary><ul>${(o.history || []).map((h) => `<li>${esc(when(h.at))} — ${esc(h.event)}</li>`).join("")}</ul></details>
      </div>
    </details>`;
  }

  async function orderAction(e, orders) {
    const card = e.target.closest("[data-order]");
    if (!card) return;
    const id = card.dataset.order;
    const f = (n) => $(`[name="${n}"]`, card).value;
    if (e.target.closest("[data-save-order]")) {
      await send(`orders/${id}`, "PATCH", {
        status: f("status"), supplierReference: f("supplierReference"), notes: f("notes"),
        tracking: f("trackingNumber") ? [{ carrier: f("carrier"), number: f("trackingNumber"), url: f("trackingUrl") }] : [],
      });
      toast("Order saved.");
      return renderOrders();
    }
    if (e.target.closest("[data-copy-packet]")) {
      await navigator.clipboard.writeText($("[data-packet]", card).textContent);
      return toast("Packet copied.");
    }
    if (e.target.closest("[data-fulfill]")) {
      if (!confirm("Confirm this order has been placed with the fulfillment partner? This can only be recorded once.")) return;
      await send(`orders/${id}/fulfill`, "POST", { reference: f("supplierReference") });
      toast("Recorded as submitted.");
      return renderOrders();
    }
    if (e.target.closest("[data-reset-fulfillment]")) {
      if (!confirm("Reset the fulfillment submission? Only do this if the fulfillment partner order was canceled.")) return;
      await send(`orders/${id}/reset-fulfillment`, "POST");
      return renderOrders();
    }
  }

  /* ---------- Quotes ---------- */
  const QUOTE_STATUSES = ["new", "reviewing", "quoted", "invoiced", "paid", "in_production", "shipped", "declined"];

  async function renderQuotes() {
    const { quotes } = await api("quotes");
    view.innerHTML = `<div class="admin-bar"><h2>Custom quote requests</h2></div>
      <div class="admin-list">${quotes.length ? quotes.map(quoteCard).join("") : '<p class="apparel-empty">No quote requests yet.</p>'}</div>`;
    view.onclick = (e) => guard(() => quoteAction(e));
  }

  function quoteCard(q) {
    const c = q.customer;
    return `
    <details class="admin-card" data-quote="${esc(q.id)}">
      <summary>
        <strong>${esc(q.number)}</strong>
        <span class="admin-status-tag s-${esc(q.status)}">${esc(label(q.status))}</span>
        <span>${esc(c.organization || c.name)}</span>
        <span>${q.totalQty} pcs &middot; ${esc(q.garmentName)}</span>
        <span class="admin-muted">${esc(when(q.createdAt))}</span>
      </summary>
      <div class="admin-card-body">
        <div class="admin-cols">
          <div>
            <h3>Request</h3>
            <dl class="admin-dl">
              <div><dt>Garment</dt><dd>${esc(q.garmentName)}</dd></div>
              <div><dt>Colors</dt><dd>${esc(q.colors.join(", "))}</dd></div>
              <div><dt>Sizes</dt><dd>${Object.entries(q.sizes).map(([s, n]) => `${esc(s)}: ${n}`).join(" · ")}</dd></div>
              <div><dt>Placement</dt><dd>${esc(q.placements.join(", "))}</dd></div>
              <div><dt>Requested delivery</dt><dd>${esc(q.deliveryDate || "Not specified")}</dd></div>
            </dl>
            <h3>Instructions</h3><p class="admin-pre-wrap">${esc(q.instructions || "—")}</p>
            <h3>Artwork</h3>
            ${q.artwork.length ? `<ul class="admin-files">${q.artwork.map((a) => `<li><a href="/api/apparel/admin/artwork?key=${encodeURIComponent(a.key)}">${esc(a.name)}</a> <small>${(a.size / 1048576).toFixed(2)} MB</small></li>`).join("")}</ul>` : '<p class="admin-muted">No files uploaded.</p>'}
          </div>
          <div>
            <h3>Contact</h3>
            <p>${esc(c.name)}<br /><a href="mailto:${esc(c.email)}">${esc(c.email)}</a><br />${esc(c.phone || "")}</p>
            <p class="admin-muted">${esc(label(c.orgType))}${c.organization ? ` — ${esc(c.organization)}` : ""}</p>
            <div class="admin-form-grid one">
              <label>Status<select name="status">${QUOTE_STATUSES.map((s) => `<option value="${s}" ${s === q.status ? "selected" : ""}>${label(s)}</option>`).join("")}</select></label>
              <label>Internal notes<textarea name="notes" rows="3">${esc(q.notes || "")}</textarea></label>
            </div>
            <div class="admin-actions"><button class="btn btn-ghost" data-save-quote>Save</button></div>
          </div>
        </div>

        <h3>Stripe invoice</h3>
        ${q.invoice?.id && q.invoice.status !== "void"
          ? `<p>Invoice ${esc(q.invoice.number || q.invoice.id)} &middot; ${usd(q.invoice.amount)} &middot; <strong>${esc(q.invoice.status)}</strong>${q.invoice.url ? ` &middot; <a href="${esc(q.invoice.url)}" target="_blank" rel="noopener">Hosted invoice</a>` : ""}</p>`
          : `<div class="admin-invoice" data-invoice>
              <div class="admin-invoice-lines" data-lines>
                <div class="admin-invoice-line"><input placeholder="Description" value="${esc(`${q.totalQty} × ${q.garmentName}, custom print`)}" /><input placeholder="Amount ($)" inputmode="decimal" /></div>
              </div>
              <div class="admin-actions">
                <button class="btn btn-ghost" data-add-line>Add line</button>
                <label class="admin-inline">Due in <input type="number" min="1" max="60" value="14" name="days" class="admin-num" /> days</label>
                <button class="btn btn-primary" data-create-invoice>Create &amp; send invoice</button>
              </div>
              <p class="apparel-fine">Stripe emails the invoice using your Stripe account's business name and branding. Set them to Brandon Fonville Creative Studios in Stripe settings.</p>
            </div>`}
        <details class="admin-history"><summary>History</summary><ul>${(q.history || []).map((h) => `<li>${esc(when(h.at))} — ${esc(h.event)}</li>`).join("")}</ul></details>
      </div>
    </details>`;
  }

  async function quoteAction(e) {
    const card = e.target.closest("[data-quote]");
    if (!card) return;
    const id = card.dataset.quote;
    if (e.target.closest("[data-save-quote]")) {
      await send(`quotes/${id}`, "PATCH", { status: $('[name="status"]', card).value, notes: $('[name="notes"]', card).value });
      toast("Quote saved.");
      return renderQuotes();
    }
    if (e.target.closest("[data-add-line]")) {
      $("[data-lines]", card).insertAdjacentHTML("beforeend", '<div class="admin-invoice-line"><input placeholder="Description" /><input placeholder="Amount ($)" inputmode="decimal" /></div>');
      return;
    }
    if (e.target.closest("[data-create-invoice]")) {
      const lines = $$(".admin-invoice-line", card).map((row) => {
        const [d, a] = $$("input", row);
        return { description: d.value, amount: toCents(a.value) };
      }).filter((l) => l.description && l.amount);
      if (!lines.length) return toast("Add at least one line with an amount.", true);
      const total = lines.reduce((s, l) => s + l.amount, 0);
      if (!confirm(`Create and email a ${usd(total)} invoice to the customer?`)) return;
      await send(`quotes/${id}/invoice`, "POST", { lines, daysUntilDue: $('[name="days"]', card).value });
      toast("Invoice sent.");
      return renderQuotes();
    }
  }

  /* ---------- Products ---------- */
  let meta = null;

  async function renderProducts() {
    const data = await api("products");
    meta = data;
    view.innerHTML = `
      <div class="admin-bar"><h2>Products</h2><div class="admin-actions">
        <button class="btn btn-ghost" data-seed>${data.usingSeed ? "Save catalog so you can edit it" : "Reload built-in catalog"}</button>
        <button class="btn btn-primary" data-new-product>New product</button></div></div>
      ${data.usingSeed ? '<p class="apparel-notice">The storefront is using the built-in catalog. Save it here to edit products, photography and fulfillment partner mapping. Reloading the built-in catalog overwrites these studio garments.</p>' : '<p class="apparel-notice">Reload built-in catalog replaces the studio garments and removes the retired “Essential Tee” listing. Other products you added are left as they are.</p>'}
      <table class="admin-table admin-products">
        <thead><tr><th>Product</th><th>Category</th><th>Status</th><th>Retail</th><th>Cost</th><th>Margin</th><th>Partner mapping</th><th></th></tr></thead>
        <tbody>${data.products.map(({ product: p, supplier: s, margins }) => {
          const m = margins[Math.min(2, margins.length - 1)] || {};
          return `<tr>
            <td><strong>${esc(p.name)}</strong>${p.placeholder ? ' <span class="admin-muted">(sample)</span>' : ""}</td>
            <td>${esc(p.audience || "—")} / ${esc(p.kind || "—")}<br /><span class="admin-muted">${esc(data.categories.find((c) => c.id === p.category)?.name || p.category)}</span></td>
            <td>${p.active ? "Live" : "Hidden"}</td>
            <td>${usd(p.price)}</td><td>${usd(m.cost)}</td><td>${pct(m.margin)}</td>
            <td>${s?.supplierProductId ? esc(s.supplierProductId) : '<span class="admin-warn">Not mapped</span>'}</td>
            <td>${data.usingSeed ? "" : `<button class="apparel-link" data-edit="${esc(p.id)}">Edit</button>`}</td>
          </tr>`;
        }).join("")}</tbody>
      </table>
      <div data-editor></div>`;
    view.onclick = (e) => guard(async () => {
      if (e.target.closest("[data-seed]")) { await send("products/seed", "POST"); toast("Catalog saved."); return renderProducts(); }
      if (e.target.closest("[data-new-product]")) return openEditor(null);
      const ed = e.target.closest("[data-edit]");
      if (ed) return openEditor(meta.products.find((r) => r.product.id === ed.dataset.edit));
    });
  }

  function kv(obj, fmt = (v) => v) {
    return Object.entries(obj || {}).map(([k, v]) => `${k}=${fmt(v)}`).join("\n");
  }
  function parseKv(text, fmt = (v) => v) {
    const out = {};
    for (const line of String(text).split("\n")) {
      const i = line.indexOf("=");
      if (i > 0) out[line.slice(0, i).trim()] = fmt(line.slice(i + 1).trim());
    }
    return out;
  }

  function openEditor(row) {
    const p = row?.product || { active: false, customizable: true, colors: [{ name: "Ink", hex: "#1e1e1e", images: [] }], sizes: ["S", "M", "L", "XL", "2XL"], placements: ["front", "back"], images: [], specs: [], silhouette: "longsleeve", category: "long-sleeve", audience: "unisex", kind: "top", price: 0 };
    const s = row?.supplier || {};
    const g = p.sizeGuide || { unit: "in", columns: [], rows: {} };
    const ed = $("[data-editor]");
    ed.innerHTML = `
      <form class="admin-editor" data-product-form>
        <div class="admin-bar"><h2>${row ? `Edit ${esc(p.name)}` : "New product"}</h2><button type="button" class="apparel-link" data-close-editor>Close</button></div>

        <h3>Storefront (public)</h3>
        <div class="admin-form-grid">
          <label>Name<input name="name" required value="${esc(p.name || "")}" /></label>
          <label>URL slug<input name="slug" value="${esc(p.slug || "")}" placeholder="auto from name" /></label>
          <label>Audience<select name="audience">${(meta.audiences || []).map((c) => `<option value="${c.id}" ${c.id === p.audience ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
          <label>Kind<select name="kind">${(meta.kinds || []).map((c) => `<option value="${c.id}" ${c.id === p.kind ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
          <label>Category<select name="category">${meta.categories.map((c) => `<option value="${c.id}" ${c.id === p.category ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
          <label>Placeholder silhouette<select name="silhouette">${meta.silhouettes.map((x) => `<option ${x === p.silhouette ? "selected" : ""}>${x}</option>`).join("")}</select></label>
          <label>Retail price ($)<input name="price" inputmode="decimal" value="${dollars(p.price)}" required /></label>
          <label>Sort order<input name="sortOrder" type="number" value="${esc(p.sortOrder || 0)}" /></label>
          <label>Featured rank (1–5)<input name="featuredRank" type="number" min="0" max="10" value="${esc(p.featuredRank || 0)}" /></label>
          <label class="span-2">Tagline<input name="tagline" value="${esc(p.tagline || "")}" /></label>
          <label class="span-2">Description<textarea name="description" rows="4">${esc(p.description || "")}</textarea></label>
          <label>Sizes (comma separated)<input name="sizes" value="${esc((p.sizes || []).join(", "))}" /></label>
          <label>Size upcharges ($, one per line: 2XL=2.00)<textarea name="sizeUpcharges" rows="3">${esc(kv(p.sizeUpcharges, dollars))}</textarea></label>
          <label class="span-2">Material &amp; specifications (one per line)<textarea name="specs" rows="4">${esc((p.specs || []).join("\n"))}</textarea></label>
          <label class="span-2">Care<input name="care" value="${esc(p.care || "")}" /></label>
          <label>Size guide unit<input name="guideUnit" value="${esc(g.unit)}" /></label>
          <label>Size guide columns (comma separated)<input name="guideColumns" value="${esc(g.columns.join(", "))}" /></label>
          <label class="span-2">Size guide rows (one per line: M=20, 29)<textarea name="guideRows" rows="5">${esc(Object.entries(g.rows).map(([k, v]) => `${k}=${v.join(", ")}`).join("\n"))}</textarea></label>
          <fieldset class="span-2 admin-checks"><legend>Print placements (custom orders)</legend>
            ${meta.placements.map((x) => `<label class="admin-inline"><input type="checkbox" name="placements" value="${x}" ${(p.placements || []).includes(x) ? "checked" : ""} /> ${x}</label>`).join("")}
          </fieldset>
          <fieldset class="span-2 admin-checks"><legend>Visibility</legend>
            <label class="admin-inline"><input type="checkbox" name="active" ${p.active ? "checked" : ""} /> Live on storefront</label>
            <label class="admin-inline"><input type="checkbox" name="featured" ${p.featured ? "checked" : ""} /> Featured</label>
            <label class="admin-inline"><input type="checkbox" name="customizable" ${p.customizable ? "checked" : ""} /> Available for custom orders</label>
            <label class="admin-inline"><input type="checkbox" name="placeholder" ${p.placeholder ? "checked" : ""} /> Mark as sample</label>
          </fieldset>
        </div>

        <h3>Colors &amp; photography</h3>
        <div class="admin-colors" data-colors>${(p.colors || []).map(colorRow).join("")}</div>
        <div class="admin-actions"><button type="button" class="btn btn-ghost" data-add-color>Add color</button></div>
        <label class="admin-block">General images (used when a color has none)
          <div class="admin-images" data-images="general">${(p.images || []).map(imageChip).join("")}</div>
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple data-upload="general" />
        </label>

        <h3>Fulfillment partner mapping (private — never sent to the storefront)</h3>
        <div class="admin-form-grid">
          <label>Fulfillment partner<input name="supplierName" value="${esc(s.supplierName || "")}" /></label>
          <label>Partner product ID<input name="supplierProductId" value="${esc(s.supplierProductId || "")}" /></label>
          <label>Default partner SKU<input name="supplierSku" value="${esc(s.supplierSku || "")}" /></label>
          <label>Partner product URL (admin reference)<input name="supplierUrl" value="${esc(s.supplierUrl || "")}" placeholder="https://" /></label>
          <label>Base unit cost ($)<input name="unitCost" inputmode="decimal" value="${dollars(s.unitCost)}" /></label>
          <label>Print / decoration cost per unit ($)<input name="printCost" inputmode="decimal" value="${dollars(s.printCost)}" /></label>
          <label>Size cost upcharges ($, 2XL=1.50)<textarea name="sizeCostUpcharges" rows="3">${esc(kv(s.sizeCostUpcharges, dollars))}</textarea></label>
          <label>Variant SKUs (Color/Size=SKU)<textarea name="variantSkus" rows="3">${esc(kv(s.variantSkus))}</textarea></label>
          <label class="span-2">Partner notes<textarea name="supplierNotes" rows="2">${esc(s.notes || "")}</textarea></label>
        </div>
        <div class="admin-margins" data-margins></div>

        <div class="admin-actions">
          <button type="submit" class="btn btn-primary">Save product</button>
          ${row ? '<button type="button" class="btn btn-ghost admin-danger" data-delete-product>Delete</button>' : ""}
        </div>
      </form>`;
    ed.scrollIntoView({ behavior: "smooth", block: "start" });
    const form = $("[data-product-form]", ed);

    const updateMargins = () => {
      const price = toCents(form.price.value);
      const up = parseKv(form.sizeUpcharges.value, toCents);
      const cu = parseKv(form.sizeCostUpcharges.value, toCents);
      const base = toCents(form.unitCost.value) + toCents(form.printCost.value);
      const sizes = form.sizes.value.split(",").map((x) => x.trim()).filter(Boolean);
      $("[data-margins]", form).innerHTML = `<table class="admin-table"><thead><tr><th>Size</th><th>Retail</th><th>Cost</th><th>Profit</th><th>Margin</th></tr></thead><tbody>${sizes.map((sz) => {
        const r = price + (up[sz] || 0); const c = base + (cu[sz] || 0);
        return `<tr><td>${esc(sz)}</td><td>${usd(r)}</td><td>${usd(c)}</td><td>${usd(r - c)}</td><td>${r ? pct((r - c) / r) : "—"}</td></tr>`;
      }).join("")}</tbody></table>`;
    };
    updateMargins();
    form.addEventListener("input", updateMargins);

    form.addEventListener("change", (e) => {
      const up = e.target.closest("[data-upload]");
      if (!up) return;
      guard(async () => {
        const target = up.dataset.upload === "general" ? $('[data-images="general"]', form) : $("[data-images]", up.closest(".admin-color"));
        for (const file of up.files) {
          const { url } = await api("media", { method: "POST", body: file, headers: { "Content-Type": file.type } });
          target.insertAdjacentHTML("beforeend", imageChip(url));
        }
        up.value = "";
        toast("Image uploaded.");
      });
    });

    form.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-editor]")) { ed.innerHTML = ""; return; }
      if (e.target.closest("[data-add-color]")) { $("[data-colors]", form).insertAdjacentHTML("beforeend", colorRow({ name: "", hex: "#1e1e1e", images: [] })); return; }
      const rmc = e.target.closest("[data-remove-color]");
      if (rmc) { rmc.closest(".admin-color").remove(); return; }
      const rmi = e.target.closest("[data-remove-image]");
      if (rmi) { e.preventDefault(); rmi.closest(".admin-image").remove(); return; }
      const mv = e.target.closest("[data-move-image]");
      if (mv) { e.preventDefault(); const chip = mv.closest(".admin-image"); chip.parentElement.prepend(chip); return; }
      if (e.target.closest("[data-delete-product]")) {
        if (!confirm(`Delete ${p.name}? This cannot be undone.`)) return;
        guard(async () => { await api(`products/${encodeURIComponent(p.id)}`, { method: "DELETE" }); toast("Deleted."); renderProducts(); });
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      guard(async () => {
        const sizes = form.sizes.value.split(",").map((x) => x.trim()).filter(Boolean);
        const imagesIn = (el) => $$(".admin-image", el).map((c) => c.dataset.url);
        const product = {
          id: row ? p.id : "", slug: form.slug.value, name: form.name.value, category: form.category.value,
          audience: form.audience.value, kind: form.kind.value, featuredRank: form.featuredRank.value,
          silhouette: form.silhouette.value, price: toCents(form.price.value), sortOrder: form.sortOrder.value,
          tagline: form.tagline.value, description: form.description.value, sizes,
          sizeUpcharges: parseKv(form.sizeUpcharges.value, toCents),
          specs: form.specs.value.split("\n").map((x) => x.trim()).filter(Boolean), care: form.care.value,
          sizeGuide: {
            unit: form.guideUnit.value,
            columns: form.guideColumns.value.split(",").map((x) => x.trim()).filter(Boolean),
            rows: parseKv(form.guideRows.value, (v) => v.split(",").map((x) => x.trim())),
          },
          placements: $$('input[name="placements"]:checked', form).map((i) => i.value),
          active: form.active.checked, featured: form.featured.checked, customizable: form.customizable.checked, placeholder: form.placeholder.checked,
          colors: $$(".admin-color", form).map((c) => ({ name: $('[name="colorName"]', c).value, hex: $('[name="colorHex"]', c).value, images: imagesIn(c) })),
          images: imagesIn($('[data-images="general"]', form)),
        };
        const supplier = {
          supplierName: form.supplierName.value, supplierProductId: form.supplierProductId.value, supplierSku: form.supplierSku.value,
          supplierUrl: form.supplierUrl.value, unitCost: toCents(form.unitCost.value), printCost: toCents(form.printCost.value),
          sizeCostUpcharges: parseKv(form.sizeCostUpcharges.value, toCents), variantSkus: parseKv(form.variantSkus.value),
          notes: form.supplierNotes.value,
        };
        await send("products", "POST", { product, supplier, previousId: row ? p.id : undefined });
        toast("Product saved.");
        renderProducts();
      });
    });
  }

  function colorRow(c) {
    return `<div class="admin-color">
      <input name="colorName" placeholder="Color name" value="${esc(c.name)}" />
      <input name="colorHex" type="color" value="${esc(c.hex)}" aria-label="Swatch color" />
      <div class="admin-images" data-images>${(c.images || []).map(imageChip).join("")}</div>
      <label class="apparel-link">Add photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-upload="color" hidden /></label>
      <button type="button" class="apparel-link" data-remove-color>Remove</button>
    </div>`;
  }
  function imageChip(url) {
    return `<span class="admin-image" data-url="${esc(url)}"><img src="${esc(url)}" alt="" /><button type="button" data-move-image title="Make primary">★</button><button type="button" data-remove-image title="Remove">×</button></span>`;
  }

  /* ---------- Discounts ---------- */
  async function renderDiscounts() {
    const { discounts } = await api("discounts");
    view.innerHTML = `
      <div class="admin-bar"><h2>Discounts</h2></div>
      <table class="admin-table"><thead><tr><th>Code</th><th>Value</th><th>Minimum</th><th>Used</th><th>Window</th><th>Status</th><th></th></tr></thead><tbody>
      ${discounts.map((d) => `<tr><td><strong>${esc(d.code)}</strong></td><td>${d.type === "percent" ? `${d.value}%` : usd(d.value)}</td><td>${d.minSubtotal ? usd(d.minSubtotal) : "—"}</td>
        <td>${d.redemptions || 0}${d.maxRedemptions ? ` / ${d.maxRedemptions}` : ""}</td><td>${esc(d.startsAt || "")} → ${esc(d.expiresAt || "")}</td><td>${d.active ? "Active" : "Off"}</td>
        <td><button class="apparel-link" data-edit-discount="${esc(d.code)}">Edit</button> <button class="apparel-link" data-delete-discount="${esc(d.code)}">Delete</button></td></tr>`).join("") || '<tr><td colspan="7" class="admin-muted">No discounts yet.</td></tr>'}
      </tbody></table>
      <form class="admin-editor" data-discount-form>
        <h3>Create or update a code</h3>
        <div class="admin-form-grid">
          <label>Code<input name="code" required /></label>
          <label>Type<select name="type"><option value="percent">Percent off</option><option value="fixed">Fixed amount ($)</option></select></label>
          <label>Value<input name="value" inputmode="decimal" required /></label>
          <label>Minimum subtotal ($)<input name="minSubtotal" inputmode="decimal" /></label>
          <label>Max redemptions (0 = unlimited)<input name="maxRedemptions" type="number" min="0" value="0" /></label>
          <label>Starts<input name="startsAt" type="date" /></label>
          <label>Expires<input name="expiresAt" type="date" /></label>
          <label class="admin-inline"><input type="checkbox" name="active" checked /> Active</label>
        </div>
        <div class="admin-actions"><button class="btn btn-primary" type="submit">Save discount</button></div>
      </form>`;
    const form = $("[data-discount-form]");
    view.onclick = (e) => guard(async () => {
      const ed = e.target.closest("[data-edit-discount]");
      if (ed) {
        const d = discounts.find((x) => x.code === ed.dataset.editDiscount);
        form.code.value = d.code; form.type.value = d.type;
        form.value.value = d.type === "percent" ? d.value : dollars(d.value);
        form.minSubtotal.value = dollars(d.minSubtotal); form.maxRedemptions.value = d.maxRedemptions || 0;
        form.startsAt.value = (d.startsAt || "").slice(0, 10); form.expiresAt.value = (d.expiresAt || "").slice(0, 10);
        form.active.checked = d.active;
        form.scrollIntoView({ behavior: "smooth" });
      }
      const del = e.target.closest("[data-delete-discount]");
      if (del && confirm(`Delete ${del.dataset.deleteDiscount}?`)) {
        await api(`discounts/${encodeURIComponent(del.dataset.deleteDiscount)}`, { method: "DELETE" });
        renderDiscounts();
      }
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      guard(async () => {
        const type = form.type.value;
        await send("discounts", "POST", {
          code: form.code.value, type, value: type === "percent" ? Number(form.value.value) : toCents(form.value.value),
          minSubtotal: toCents(form.minSubtotal.value), maxRedemptions: form.maxRedemptions.value,
          startsAt: form.startsAt.value ? `${form.startsAt.value}T00:00:00` : null,
          expiresAt: form.expiresAt.value ? `${form.expiresAt.value}T23:59:59` : null,
          active: form.active.checked,
        });
        toast("Discount saved.");
        renderDiscounts();
      });
    });
  }

  /* ---------- Settings ---------- */
  async function renderSettings() {
    const [{ settings }, { integrations }] = await Promise.all([api("settings"), api("status")]);
    view.innerHTML = `
      <form class="admin-editor" data-settings-form>
        <div class="admin-bar"><h2>Settings</h2></div>
        <h3>Shipping (US)</h3>
        <div class="admin-form-grid">
          <label>Flat shipping rate ($)<input name="shippingFlat" inputmode="decimal" value="${dollars(settings.shippingFlat)}" /></label>
          <label>Free shipping over ($, 0 = never)<input name="freeShippingOver" inputmode="decimal" value="${dollars(settings.freeShippingOver)}" /></label>
        </div>
        <div class="admin-actions"><button class="btn btn-primary" type="submit">Save settings</button></div>
        <h3>Fulfillment providers</h3>
        <ul class="admin-files">${integrations.providers.map((p) => `<li><strong>${esc(p.label)}</strong> — ${p.configured ? "available" : "not available"}. <span class="admin-muted">${esc(p.note)}</span></li>`).join("")}</ul>
        <p class="apparel-fine">The active provider is set with the FULFILLMENT_PROVIDER environment variable (default: manual).</p>
      </form>`;
    $("[data-settings-form]").addEventListener("submit", (e) => {
      e.preventDefault();
      guard(async () => {
        const f = e.target;
        await send("settings", "PUT", { shippingFlat: toCents(f.shippingFlat.value), freeShippingOver: toCents(f.freeShippingOver.value) });
        toast("Settings saved.");
      });
    });
  }

  /* ---------- Tabs ---------- */
  const TABS = { orders: renderOrders, quotes: renderQuotes, products: renderProducts, discounts: renderDiscounts, settings: renderSettings };
  function show(tab) {
    $$("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
    view.onclick = null;
    view.innerHTML = '<p class="apparel-empty">Loading…</p>';
    history.replaceState(null, "", `#${tab}`);
    guard(TABS[tab]);
  }
  $("[data-admin-tabs]").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) show(b.dataset.tab); });

  guard(loadStatus);
  show(TABS[location.hash.slice(1)] ? location.hash.slice(1) : "orders");
})();
