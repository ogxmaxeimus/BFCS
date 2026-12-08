/* Brandon Fonville Creative Studios — Apparel storefront */
(function () {
  "use strict";

  const BAG_KEY = "bfcs_bag_v1";
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (cents) => `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
  const money2 = (cents) => `$${(cents / 100).toFixed(2)}`;

  async function api(path, opts = {}) {
    const res = await fetch(path, {
      ...opts,
      headers: { ...(opts.body && typeof opts.body === "string" ? { "Content-Type": "application/json" } : {}), ...(opts.headers || {}) },
    });
    let data = {};
    try { data = await res.json(); } catch { /* non-JSON */ }
    if (!res.ok || data.ok === false) throw new Error(data.error || "Something went wrong. Please try again.");
    return data;
  }

  const STOREFRONT_AUDIENCES = ["men", "women", "unisex", "kids"];
  const STOREFRONT_KINDS = ["top", "bottom"];
  function catalogLooksComplete(products) {
    if (!Array.isArray(products) || !products.length) return false;
    return STOREFRONT_AUDIENCES.every((audience) => STOREFRONT_KINDS.every((kind) =>
      products.some((p) => p && p.featured && p.audience === audience && p.kind === kind)
    ));
  }
  const SEASONAL_CATS = ["long-sleeve", "sweatshirts", "hoodies", "sweatpants"];
  const isSeasonal = (p) => p && SEASONAL_CATS.includes(p.category);
  async function seedCatalog() {
    const res = await fetch("/assets/apparel/catalog.json", { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("Catalog unavailable.");
    return res.json();
  }

  /* ---------- Bag ---------- */
  const bag = {
    read() {
      try { const v = JSON.parse(localStorage.getItem(BAG_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
    },
    write(items) {
      localStorage.setItem(BAG_KEY, JSON.stringify(items));
      updateBagCount();
    },
    add(item) {
      const items = bag.read();
      const hit = items.find((i) => i.productId === item.productId && i.color === item.color && i.size === item.size);
      if (hit) hit.qty = Math.min(50, hit.qty + item.qty);
      else items.push(item);
      bag.write(items);
    },
    clear() { bag.write([]); },
  };

  function updateBagCount() {
    const n = bag.read().reduce((s, i) => s + (i.qty || 0), 0);
    $$("[data-bag-count]").forEach((el) => { el.textContent = String(n); });
  }

  /* ---------- Drawn silhouettes stay the primary visual; real photos sit beside them ---------- */
  const SHAPES = {
    tee: '<path d="M128 70 L168 46 Q200 76 232 46 L272 70 L344 128 L310 176 L280 156 L280 424 L120 424 L120 156 L90 176 L56 128 Z"/>',
    longsleeve: '<path d="M128 70 L168 46 Q200 76 232 46 L272 70 L322 116 L358 392 L318 400 L282 178 L282 424 L118 424 L118 178 L82 400 L42 392 L78 116 Z"/>',
    crew: '<path d="M124 72 L166 48 Q200 74 234 48 L276 72 L326 118 L360 384 L320 394 L286 182 L286 410 L114 410 L114 182 L80 394 L40 384 L74 118 Z"/><rect x="114" y="400" width="172" height="26" rx="3" opacity=".82"/>',
    hoodie: '<path d="M124 80 L160 60 L240 60 L276 80 L326 124 L360 390 L320 400 L286 186 L286 410 L114 410 L114 186 L80 400 L40 390 L74 124 Z"/><path d="M150 72 Q200 0 250 72 Q236 118 200 124 Q164 118 150 72 Z" opacity=".9"/><path d="M146 300 L254 300 L272 372 L128 372 Z" opacity=".82"/><rect x="114" y="400" width="172" height="26" rx="3" opacity=".82"/>',
    pants: '<path d="M138 72 L262 72 L274 118 L292 430 L228 442 L210 210 L190 442 L108 430 L126 118 Z"/><rect x="138" y="68" width="124" height="18" rx="3" opacity=".88"/>',
    shorts: '<path d="M138 78 L262 78 L276 128 L304 268 L228 282 L200 168 L172 282 L96 268 L124 128 Z"/><rect x="138" y="74" width="124" height="18" rx="3" opacity=".88"/>',
  };
  function luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }
  function garmentSvg(type, hex, label) {
    const light = luminance(hex) > 0.6;
    const mark = [200, 196];
    return `<svg class="garment-art" viewBox="0 0 400 480" role="img" aria-label="${esc(label)}">
      <g fill="${esc(hex)}" stroke="${light ? "rgba(30,30,30,.22)" : "rgba(255,255,255,.08)"}" stroke-width="1.5" stroke-linejoin="round">${SHAPES[type] || SHAPES.tee}</g>
      <text x="${mark[0]}" y="${mark[1]}" text-anchor="middle" font-family="Bebas Neue, Arial Narrow, sans-serif" font-size="22" letter-spacing="3" fill="${light ? "#1e1e1e" : "#fefff8"}" opacity=".72">BFCS</text>
    </svg>`;
  }

  function productImages(product, color) {
    const c = product.colors.find((x) => x.name === color) || product.colors[0];
    return (c?.images?.length ? c.images : product.images) || [];
  }

  function mediaFor(product, color, { large = false } = {}) {
    const imgs = productImages(product, color);
    const c = product.colors.find((x) => x.name === color) || product.colors[0];
    const svg = garmentSvg(product.silhouette, c?.hex || "#1e1e1e", product.name);
    if (!imgs.length) return svg;
    return `${svg}<img class="product-card-photo" src="${esc(imgs[0])}" alt="${esc(product.name)}" loading="${large ? "eager" : "lazy"}" decoding="async" />`;
  }

  function lineMedia(l) {
    if (l.image) return `<img src="${esc(l.image)}" alt="" />`;
    return `<span class="cart-line-ph" aria-hidden="true">${l.hex ? garmentSvg(l.silhouette, l.hex, "") : ""}</span>`;
  }

  function reveal(root) {
    requestAnimationFrame(() => $$(".reveal", root).forEach((el) => el.classList.add("in")));
  }

  /* ---------- Catalog ---------- */
  async function initCatalog() {
    const grid = $("[data-product-grid]");
    const audienceNav = $("[data-audiences]");
    const filters = $("[data-filters]");
    let data;
    try {
      data = await api("/api/apparel/products");
    } catch (err) {
      data = { error: err.message };
    }
    if (!catalogLooksComplete(data?.products)) {
      try {
        const seed = await seedCatalog();
        if (catalogLooksComplete(seed.products)) {
          data = {
            ...seed,
            shipping: data?.shipping || seed.shipping,
            audiences: data?.audiences || seed.audiences,
            kinds: data?.kinds || seed.kinds,
            categories: data?.categories || seed.categories,
          };
        }
      } catch { /* keep API payload */ }
    }
    if (!catalogLooksComplete(data?.products) && !Array.isArray(data?.products)) {
      grid.innerHTML = `<p class="apparel-empty">${esc(data?.error || "Something went wrong. Please try again.")}</p>`;
      return;
    }
    const { shipping } = data;
    const categories = (data.categories || []).filter((c) => c.id === "custom" || SEASONAL_CATS.includes(c.id));
    const products = (data.products || []).filter(isSeasonal);
    const audiences = data.audiences || [
      { id: "men", name: "Men" }, { id: "women", name: "Women" },
      { id: "unisex", name: "Unisex" }, { id: "kids", name: "Kids" },
    ];
    if (products.some((p) => p.placeholder)) $("[data-placeholder-notice]").hidden = false;
    const ship = $("[data-shipping-copy]");
    if (ship && shipping?.freeOver) ship.textContent = `Standard US shipping ${money(shipping.flat)}, complimentary on orders over ${money(shipping.freeOver)}. Allow production time before your order ships.`;

    const present = categories.filter((c) => c.id !== "custom" && products.some((p) => p.category === c.id));
    audienceNav.innerHTML = audiences.map((a, i) =>
      `<button type="button" class="apparel-filter${i === 0 ? " is-active" : ""}" data-audience="${esc(a.id)}">${esc(a.name)}</button>`
    ).join("") + `<a class="apparel-filter apparel-filter-link" href="/apparel/custom">Custom</a>`;
    filters.innerHTML = [`<button type="button" class="apparel-filter is-active" data-cat="all">All types</button>`]
      .concat(present.map((c) => `<button type="button" class="apparel-filter" data-cat="${esc(c.id)}">${esc(c.name)}</button>`)).join("");

    const catName = (id) => categories.find((c) => c.id === id)?.name || "";
    const kindName = (k) => (k === "bottom" ? "Bottoms" : "Tops");
    const TOP_CATS = ["long-sleeve", "sweatshirts", "hoodies"];
    const BOTTOM_CATS = ["sweatpants"];
    function inferredKind(p) {
      if (p.kind === "top" || p.kind === "bottom") return p.kind;
      if (BOTTOM_CATS.includes(p.category)) return "bottom";
      if (TOP_CATS.includes(p.category)) return "top";
      return "";
    }
    function poolFor(audience) {
      const tagged = products.filter((p) => p.audience === audience);
      if (tagged.length) return tagged;
      if (products.some((p) => p.audience)) return [];
      return products;
    }

    function card(p, i) {
      return `<article class="product-card reveal" style="--i:${i % 6}">
        <a href="/apparel/p/${encodeURIComponent(p.slug)}" class="product-card-link">
          <div class="product-card-media">${mediaFor(p, p.colors[0]?.name)}${p.placeholder ? '<span class="product-badge">Sample</span>' : ""}</div>
          <div class="product-card-meta">
            <div><h3>${esc(p.name)}</h3><p>${esc(catName(p.category))}</p></div>
            <span class="product-card-price">${money(p.price)}</span>
          </div>
          <div class="product-card-swatches" aria-label="${p.colors.length} colors">${p.colors.map((c) => `<span style="--sw:${esc(c.hex)}" title="${esc(c.name)}"></span>`).join("")}</div>
        </a>
      </article>`;
    }

    function render() {
      let audience = $("[data-audience].is-active", audienceNav)?.dataset.audience || "men";
      const cat = $("[data-cat].is-active", filters)?.dataset.cat || "all";
      let pool = poolFor(audience);
      if (!pool.length) {
        const fallback = audiences.find((a) => products.some((p) => p.audience === a.id));
        if (fallback) {
          audience = fallback.id;
          $$("[data-audience]", audienceNav).forEach((b) => b.classList.toggle("is-active", b.dataset.audience === audience));
          pool = poolFor(audience);
        } else {
          pool = products;
        }
      }
      if (cat !== "all") pool = pool.filter((p) => p.category === cat);
      const groups = ["top", "bottom"].map((kind) => {
        let list = pool.filter((p) => inferredKind(p) === kind);
        if (cat === "all") {
          const featured = list.filter((p) => p.featured).sort((a, b) => (a.featuredRank || 99) - (b.featuredRank || 99)).slice(0, 5);
          list = featured.length ? featured : list.slice().sort((a, b) => a.name.localeCompare(b.name)).slice(0, 5);
        } else {
          list = list.slice().sort((a, b) => (a.featuredRank || 99) - (b.featuredRank || 99) || a.name.localeCompare(b.name));
        }
        if (!list.length) return "";
        return `<section class="apparel-kind" aria-labelledby="kind-${kind}">
          <h3 id="kind-${kind}" class="apparel-kind-title">${kindName(kind)}</h3>
          <div class="apparel-grid">${list.map((p, i) => card(p, i)).join("")}</div>
        </section>`;
      }).filter(Boolean);
      grid.innerHTML = groups.join("") || `<p class="apparel-empty">New pieces are on the way.</p>`;
      reveal(grid);
      const params = new URLSearchParams();
      if (audience !== "men") params.set("audience", audience);
      if (cat !== "all") params.set("category", cat);
      const q = params.toString();
      history.replaceState(null, "", q ? `/apparel?${q}` : "/apparel");
    }

    audienceNav.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-audience]");
      if (!btn) return;
      $$("[data-audience]", audienceNav).forEach((b) => b.classList.toggle("is-active", b === btn));
      render();
    });
    filters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      $$("[data-cat]", filters).forEach((b) => b.classList.toggle("is-active", b === btn));
      render();
    });

    const params = new URLSearchParams(location.search);
    const startAud = audiences.some((a) => a.id === params.get("audience")) ? params.get("audience") : "men";
    const startCat = present.some((c) => c.id === params.get("category")) ? params.get("category") : "all";
    $$("[data-audience]", audienceNav).forEach((b) => b.classList.toggle("is-active", b.dataset.audience === startAud));
    $$("[data-cat]", filters).forEach((b) => b.classList.toggle("is-active", b.dataset.cat === startCat));
    render();
  }

  /* ---------- Product ---------- */
  async function initProduct() {
    const root = $("[data-product-root]");
    const slug = decodeURIComponent(location.pathname.replace(/^\/apparel\/p\//, "").replace(/\/$/, "")) ||
      new URLSearchParams(location.search).get("slug");
    let product;
    try {
      ({ product } = await api(`/api/apparel/products/${encodeURIComponent(slug || "")}`));
    } catch (err) {
      try {
        const seed = await seedCatalog();
        product = (seed.products || []).find((p) => p.slug === slug);
        if (!product) throw err;
      } catch (inner) {
        root.innerHTML = `<div class="apparel-empty"><p>${esc(inner.message)}</p><a class="btn btn-ghost" href="/apparel">Back to apparel</a></div>`;
        return;
      }
    }
    document.title = `${product.name} | Apparel | Brandon Fonville Creative Studios`;
    $("[data-crumb]").textContent = product.name;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", product.tagline || product.description.slice(0, 150));

    const state = { color: product.colors[0]?.name, size: product.sizes.length === 1 ? product.sizes[0] : null, qty: 1 };
    const priceFor = (size) => product.price + ((product.sizeUpcharges || {})[size] || 0);

    root.innerHTML = `
      <article class="product-detail">
        <div class="product-gallery" data-gallery></div>
        <div class="product-info">
          ${product.placeholder ? '<p class="apparel-notice">Sample product. Details and pricing are placeholders.</p>' : ""}
          <h1 class="product-title">${esc(product.name)}</h1>
          <p class="product-tagline">${esc(product.tagline || "")}</p>
          <p class="product-price" data-price>${money(priceFor(state.size))}</p>

          <div class="product-option">
            <div class="product-option-head"><span>Color</span><span data-color-name>${esc(state.color)}</span></div>
            <div class="swatches" role="radiogroup" aria-label="Color">
              ${product.colors.map((c) => `<button type="button" class="swatch" role="radio" aria-checked="${c.name === state.color}" aria-label="${esc(c.name)}" data-color="${esc(c.name)}" style="--sw:${esc(c.hex)}"></button>`).join("")}
            </div>
          </div>

          <div class="product-option">
            <div class="product-option-head"><span>Size</span>${product.sizeGuide ? '<button type="button" class="apparel-link" data-open-guide>Size guide</button>' : ""}</div>
            <div class="size-grid" role="radiogroup" aria-label="Size">
              ${product.sizes.map((s) => `<button type="button" class="size-btn" role="radio" aria-checked="${s === state.size}" data-size="${esc(s)}">${esc(s)}${product.sizeUpcharges?.[s] ? `<small>+${money(product.sizeUpcharges[s])}</small>` : ""}</button>`).join("")}
            </div>
          </div>

          <div class="product-buy">
            <div class="qty" aria-label="Quantity">
              <button type="button" data-qty="-1" aria-label="Decrease quantity">&minus;</button>
              <input type="number" min="1" max="50" value="1" inputmode="numeric" aria-label="Quantity" data-qty-input />
              <button type="button" data-qty="1" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="btn btn-primary product-add" data-add>Add to bag</button>
          </div>
          <p class="apparel-form-error" data-add-msg role="status" hidden></p>

          <div class="product-copy"><p>${esc(product.description)}</p></div>

          <details class="product-acc" open><summary>Material &amp; specifications</summary>
            <ul>${(product.specs || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul></details>
          ${product.care ? `<details class="product-acc"><summary>Care</summary><p>${esc(product.care)}</p></details>` : ""}
          <details class="product-acc"><summary>Production &amp; shipping</summary><p>Made to order by Brandon Fonville Creative Studios. Please allow production time before your order ships. Tracking is emailed once your order is on its way.</p></details>
          ${product.customizable ? `<a class="apparel-link product-custom-link" href="/apparel/custom?garment=${encodeURIComponent(product.id)}">Order this garment with your own artwork &rarr;</a>` : ""}
        </div>
      </article>`;

    const gallery = $("[data-gallery]", root);
    function silhouetteMarkup() {
      const c = product.colors.find((x) => x.name === state.color);
      return garmentSvg(product.silhouette, c.hex, product.name);
    }
    function renderGallery() {
      const imgs = productImages(product, state.color);
      const svg = silhouetteMarkup();
      const thumbs = imgs.length
        ? `<div class="product-thumbs">
            <button type="button" aria-label="${esc(product.name)} silhouette" data-view="silhouette" class="is-active">${svg}</button>
            ${imgs.map((src) => `<button type="button" aria-label="${esc(product.name)}" data-thumb="${esc(src)}"><img src="${esc(src)}" alt="${esc(product.name)}" loading="lazy" /></button>`).join("")}
          </div>`
        : "";
      gallery.innerHTML = `<div class="product-gallery-main" data-gallery-main>${svg}</div>${thumbs}`;
    }
    renderGallery();
    gallery.addEventListener("click", (e) => {
      const t = e.target.closest("[data-thumb], [data-view]");
      if (!t) return;
      const main = $("[data-gallery-main]", gallery);
      if (t.dataset.view === "silhouette") main.innerHTML = silhouetteMarkup();
      else main.innerHTML = `<img src="${esc(t.dataset.thumb)}" alt="${esc(product.name)}" />`;
      $$("[data-thumb], [data-view]", gallery).forEach((b) => b.classList.toggle("is-active", b === t));
    });

    const msg = $("[data-add-msg]", root);
    root.addEventListener("click", (e) => {
      const sw = e.target.closest("[data-color]");
      if (sw) {
        state.color = sw.dataset.color;
        $$("[data-color]", root).forEach((b) => b.setAttribute("aria-checked", String(b === sw)));
        $("[data-color-name]", root).textContent = state.color;
        renderGallery();
      }
      const sz = e.target.closest("[data-size]");
      if (sz) {
        state.size = sz.dataset.size;
        $$("[data-size]", root).forEach((b) => b.setAttribute("aria-checked", String(b === sz)));
        $("[data-price]", root).textContent = money(priceFor(state.size));
        msg.hidden = true;
      }
      const q = e.target.closest("[data-qty]");
      if (q) {
        const input = $("[data-qty-input]", root);
        input.value = String(Math.min(50, Math.max(1, (parseInt(input.value, 10) || 1) + Number(q.dataset.qty))));
      }
      if (e.target.closest("[data-open-guide]")) openGuide(product);
      if (e.target.closest("[data-add]")) {
        if (!state.size) {
          msg.textContent = "Please choose a size.";
          msg.hidden = false;
          return;
        }
        const qty = Math.min(50, Math.max(1, parseInt($("[data-qty-input]", root).value, 10) || 1));
        bag.add({ productId: product.id, slug: product.slug, name: product.name, color: state.color, size: state.size, qty });
        msg.innerHTML = `Added to your bag. <a href="/apparel/cart">View bag</a>`;
        msg.hidden = false;
        msg.classList.add("is-success");
      }
    });
  }

  function openGuide(product) {
    const dlg = $("[data-size-guide]");
    const g = product.sizeGuide;
    $("[data-size-guide-body]", dlg).innerHTML = `
      <div class="size-table-wrap"><table class="size-table">
        <thead><tr><th>Size</th>${g.columns.map((c) => `<th>${esc(c)} (${esc(g.unit)})</th>`).join("")}</tr></thead>
        <tbody>${Object.entries(g.rows).map(([size, vals]) => `<tr><th scope="row">${esc(size)}</th>${vals.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>`;
    dlg.showModal();
    dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-close-dialog]")) dlg.close(); }, { once: false });
  }

  /* ---------- Cart ---------- */
  async function initCart() {
    const root = $("[data-cart-root]");
    let code = sessionStorage.getItem("bfcs_discount") || "";

    async function render() {
      const items = bag.read();
      if (!items.length) {
        root.innerHTML = `<div class="apparel-empty"><p>Your bag is empty.</p><a class="btn btn-primary" href="/apparel">Shop apparel</a></div>`;
        return;
      }
      let priced;
      try {
        priced = await api("/api/apparel/price", { method: "POST", body: JSON.stringify({ items, discountCode: code }) });
      } catch (err) {
        root.innerHTML = `<div class="apparel-empty"><p>${esc(err.message)}</p><button class="btn btn-ghost" type="button" data-clear>Clear bag</button></div>`;
        return;
      }
      root.innerHTML = `
        <div class="cart-layout">
          <ul class="cart-lines">
            ${priced.lines.map((l, i) => `
              <li class="cart-line">
                <a class="cart-line-media" href="/apparel/p/${encodeURIComponent(l.slug)}">${lineMedia(l)}</a>
                <div class="cart-line-info">
                  <a href="/apparel/p/${encodeURIComponent(l.slug)}"><strong>${esc(l.name)}</strong></a>
                  <span>${esc(l.color)} / ${esc(l.size)}</span>
                  <span>${money2(l.unitPrice)} each</span>
                </div>
                <div class="qty qty-sm">
                  <button type="button" data-line="${i}" data-step="-1" aria-label="Decrease">&minus;</button>
                  <span aria-live="polite">${l.qty}</span>
                  <button type="button" data-line="${i}" data-step="1" aria-label="Increase">+</button>
                </div>
                <div class="cart-line-total">${money2(l.lineTotal)}<button type="button" class="apparel-link" data-remove="${i}">Remove</button></div>
              </li>`).join("")}
          </ul>
          <aside class="cart-summary">
            <h2>Summary</h2>
            <form class="cart-discount" data-discount>
              <label for="discountCode" class="visually-hidden">Discount code</label>
              <input id="discountCode" name="code" placeholder="Discount code" value="${esc(code)}" autocomplete="off" />
              <button type="submit" class="apparel-link">Apply</button>
            </form>
            ${priced.discount.error ? `<p class="apparel-form-error">${esc(priced.discount.error)}</p>` : ""}
            <dl>
              <div><dt>Subtotal</dt><dd>${money2(priced.subtotal)}</dd></div>
              ${priced.discount.amount ? `<div><dt>Discount (${esc(priced.discount.code)})</dt><dd>&minus;${money2(priced.discount.amount)}</dd></div>` : ""}
              <div><dt>Shipping</dt><dd>${priced.shipping ? money2(priced.shipping) : "Complimentary"}</dd></div>
              <div><dt>Tax</dt><dd>Calculated at checkout</dd></div>
              <div class="cart-total"><dt>Total</dt><dd>${money2(priced.total)}</dd></div>
            </dl>
            ${priced.freeShippingOver && priced.shipping ? `<p class="apparel-fine">Complimentary shipping on orders over ${money(priced.freeShippingOver)}.</p>` : ""}
            ${priced.checkoutAvailable
              ? `<button type="button" class="btn btn-primary btn-block" data-checkout>Secure checkout</button><p class="apparel-fine">You&rsquo;ll complete payment on a secure Stripe page for Brandon Fonville Creative Studios.</p>`
              : `<button type="button" class="btn btn-primary btn-block" disabled>Checkout coming soon</button><p class="apparel-fine">Online checkout isn&rsquo;t live yet. To order now, <a href="/write">contact the studio</a>.</p>`}
            <p class="apparel-form-error" data-checkout-error role="alert" hidden></p>
          </aside>
        </div>`;
      if (priced.discount.error) { code = ""; sessionStorage.removeItem("bfcs_discount"); }
    }

    root.addEventListener("click", async (e) => {
      const items = bag.read();
      const step = e.target.closest("[data-step]");
      if (step) {
        const i = Number(step.dataset.line);
        items[i].qty = Math.min(50, Math.max(1, items[i].qty + Number(step.dataset.step)));
        bag.write(items);
        return render();
      }
      const rm = e.target.closest("[data-remove]");
      if (rm) {
        items.splice(Number(rm.dataset.remove), 1);
        bag.write(items);
        return render();
      }
      if (e.target.closest("[data-clear]")) { bag.clear(); return render(); }
      const co = e.target.closest("[data-checkout]");
      if (co) {
        co.disabled = true;
        co.textContent = "Preparing checkout…";
        try {
          const { url } = await api("/api/apparel/checkout", { method: "POST", body: JSON.stringify({ items, discountCode: code }) });
          location.assign(url);
        } catch (err) {
          const el = $("[data-checkout-error]", root);
          el.textContent = err.message;
          el.hidden = false;
          co.disabled = false;
          co.textContent = "Secure checkout";
        }
      }
    });
    root.addEventListener("submit", (e) => {
      if (!e.target.closest("[data-discount]")) return;
      e.preventDefault();
      code = e.target.code.value.trim().toUpperCase();
      if (code) sessionStorage.setItem("bfcs_discount", code); else sessionStorage.removeItem("bfcs_discount");
      render();
    });
    render();
  }

  /* ---------- Confirmation ---------- */
  async function initConfirmed() {
    const root = $("[data-confirm-root]");
    const sessionId = new URLSearchParams(location.search).get("session_id");
    if (!sessionId) {
      root.innerHTML = `<div class="apparel-empty"><p>No order reference found.</p><a class="btn btn-ghost" href="/apparel">Back to apparel</a></div>`;
      return;
    }
    try {
      const { order } = await api(`/api/apparel/order?session_id=${encodeURIComponent(sessionId)}`);
      bag.clear();
      sessionStorage.removeItem("bfcs_discount");
      root.innerHTML = `
        <header class="page-hero">
          <span class="section-index">Order ${esc(order.number)}</span>
          <h1>Thank You.</h1>
          <p class="page-lead">Your order is confirmed${order.email ? ` and a receipt is on its way to <strong>${esc(order.email)}</strong>` : ""}. Each piece is now made to order; we&rsquo;ll email tracking once it ships.</p>
        </header>
        <div class="cart-layout">
          <ul class="cart-lines">${order.items.map((l) => `
            <li class="cart-line"><span class="cart-line-media">${lineMedia(l)}</span>
              <div class="cart-line-info"><strong>${esc(l.name)}</strong><span>${esc(l.color)} / ${esc(l.size)} &middot; Qty ${l.qty}</span></div>
              <div class="cart-line-total">${money2(l.lineTotal)}</div></li>`).join("")}
          </ul>
          <aside class="cart-summary"><h2>Paid</h2><dl>
            <div><dt>Subtotal</dt><dd>${money2(order.subtotal)}</dd></div>
            ${order.discount ? `<div><dt>Discount</dt><dd>&minus;${money2(order.discount)}</dd></div>` : ""}
            <div><dt>Shipping</dt><dd>${order.shipping ? money2(order.shipping) : "Complimentary"}</dd></div>
            ${order.tax ? `<div><dt>Tax</dt><dd>${money2(order.tax)}</dd></div>` : ""}
            <div class="cart-total"><dt>Total</dt><dd>${money2(order.total)}</dd></div></dl>
            ${order.tracking.length ? `<p class="apparel-fine">Tracking: ${order.tracking.map((t) => t.url ? `<a href="${esc(t.url)}" rel="noopener">${esc(t.carrier)} ${esc(t.number)}</a>` : `${esc(t.carrier)} ${esc(t.number)}`).join(", ")}</p>` : ""}
            <a class="btn btn-ghost btn-block" href="/apparel">Continue shopping</a>
          </aside>
        </div>`;
    } catch (err) {
      root.innerHTML = `<div class="apparel-empty"><p>${esc(err.message)}</p><p class="apparel-fine">If you were charged, your receipt email is your confirmation. <a href="/write">Contact the studio</a> with any questions.</p></div>`;
    }
  }

  /* ---------- Custom quote ---------- */
  const PLACEMENT_LABELS = { front: "Front", back: "Back", "left-sleeve": "Left sleeve", "right-sleeve": "Right sleeve" };

  async function initCustom() {
    const form = $("[data-custom-form]");
    const garmentsEl = $("[data-garments]");
    const err = $("[data-form-error]");
    const files = [];
    let products = [];
    let current = null;

    const date = $("#deliveryDate");
    const min = new Date(Date.now() + 7 * 86400000);
    date.min = min.toISOString().slice(0, 10);

    try {
      ({ products } = await api("/api/apparel/products"));
      products = products.filter((p) => p.customizable && isSeasonal(p))
        .sort((a, b) => (a.audience || "").localeCompare(b.audience || "") || (a.kind || "").localeCompare(b.kind || "") || a.name.localeCompare(b.name));
    } catch (e) {
      garmentsEl.innerHTML = `<p class="apparel-empty">${esc(e.message)}</p>`;
      return;
    }

    garmentsEl.innerHTML = products.map((p) => `
      <label class="garment-option">
        <input type="radio" name="garmentId" value="${esc(p.id)}" />
        <span class="garment-option-media">${mediaFor(p, p.colors[0]?.name)}</span>
        <span class="garment-option-name">${esc(p.name)}</span>
        <span class="garment-option-meta">${esc(p.audience || "")} ${esc(p.kind || "")} &middot; ${p.sizes.length} sizes &middot; ${p.colors.length} colors</span>
      </label>`).join("");

    function selectGarment(id) {
      current = products.find((p) => p.id === id);
      if (!current) return;
      $$("[data-needs-garment]").forEach((f) => { f.disabled = false; });
      $("[data-custom-colors]").innerHTML = current.colors.map((c, i) => `
        <label class="swatch-check"><input type="checkbox" name="colors" value="${esc(c.name)}" ${i === 0 ? "checked" : ""} /><span class="swatch" style="--sw:${esc(c.hex)}"></span><span>${esc(c.name)}</span></label>`).join("");
      $("[data-custom-sizes]").innerHTML = current.sizes.map((s) => `
        <label class="size-qty"><span>${esc(s)}</span><input type="number" min="0" max="5000" inputmode="numeric" placeholder="0" data-size-qty="${esc(s)}" /></label>`).join("");
      const placements = current.placements?.length ? current.placements : ["front"];
      $("[data-custom-placements]").innerHTML = ["front", "back", "left-sleeve", "right-sleeve"].map((p) => {
        const ok = placements.includes(p);
        return `<label class="placement ${ok ? "" : "is-disabled"}"><input type="checkbox" name="placements" value="${p}" ${ok ? "" : "disabled"} ${p === "front" && ok ? "checked" : ""} /><span>${PLACEMENT_LABELS[p]}</span>${ok ? "" : "<small>Not available</small>"}</label>`;
      }).join("");
      updateTotal();
    }

    function updateTotal() {
      const total = $$("[data-size-qty]").reduce((s, el) => s + (parseInt(el.value, 10) || 0), 0);
      $("[data-total-qty]").textContent = String(total);
    }

    garmentsEl.addEventListener("change", (e) => { if (e.target.name === "garmentId") selectGarment(e.target.value); });
    form.addEventListener("input", (e) => { if (e.target.matches("[data-size-qty]")) updateTotal(); });

    const preset = new URLSearchParams(location.search).get("garment");
    const presetInput = preset && $(`input[name="garmentId"][value="${CSS.escape(preset)}"]`, garmentsEl);
    if (presetInput) { presetInput.checked = true; selectGarment(preset); }

    const fileInput = $("[data-file-input]");
    const fileList = $("[data-file-list]");
    const OK_EXT = /\.(png|jpe?g|pdf|svg|ai|eps)$/i;
    function renderFiles() {
      fileList.innerHTML = files.map((f, i) => `<li><span>${esc(f.name)}</span><small>${(f.size / 1048576).toFixed(1)} MB</small><button type="button" class="apparel-link" data-remove-file="${i}">Remove</button></li>`).join("");
    }
    function addFiles(list) {
      for (const f of list) {
        if (files.length >= 6) break;
        if (!OK_EXT.test(f.name)) { showError(`${f.name}: unsupported format.`); continue; }
        if (f.size > 4.5 * 1048576) { showError(`${f.name} is over 4.5 MB. Submit without it and we'll arrange a transfer.`); continue; }
        files.push(f);
      }
      renderFiles();
    }
    fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
    const drop = $("[data-drop]");
    ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("is-over")));
    drop.addEventListener("drop", (e) => { e.preventDefault(); addFiles(e.dataTransfer.files); });
    fileList.addEventListener("click", (e) => {
      const b = e.target.closest("[data-remove-file]");
      if (b) { files.splice(Number(b.dataset.removeFile), 1); renderFiles(); }
    });

    function showError(m) { err.textContent = m; err.hidden = false; }

    function mimeFor(f) {
      const ext = f.name.split(".").pop().toLowerCase();
      return { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", pdf: "application/pdf", svg: "image/svg+xml", ai: "application/illustrator", eps: "application/postscript" }[ext];
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      err.hidden = true;
      if (!current) return showError("Please select a garment.");
      const sizes = {};
      $$("[data-size-qty]").forEach((el) => { const q = parseInt(el.value, 10); if (q > 0) sizes[el.dataset.sizeQty] = q; });
      const payload = {
        garmentId: current.id,
        colors: $$('input[name="colors"]:checked', form).map((i) => i.value),
        sizes,
        placements: $$('input[name="placements"]:checked', form).map((i) => i.value),
        orgType: form.orgType.value, organization: form.organization.value, deliveryDate: form.deliveryDate.value,
        name: form.name.value, email: form.email.value, phone: form.phone.value,
        instructions: form.instructions.value, website: form.website.value,
      };
      if (!payload.colors.length) return showError("Please choose at least one color.");
      if (!Object.keys(sizes).length) return showError("Please enter a quantity for at least one size.");
      if (!payload.placements.length) return showError("Please choose a print placement.");
      if (!payload.name.trim() || !form.email.checkValidity() || !payload.email.trim()) return showError("Please enter your name and a valid email.");

      const btn = $("[data-submit]");
      btn.disabled = true;
      btn.textContent = "Submitting…";
      try {
        const res = await api("/api/apparel/quote", { method: "POST", body: JSON.stringify(payload) });
        const failed = [];
        for (let i = 0; i < files.length; i++) {
          btn.textContent = `Uploading artwork ${i + 1} of ${files.length}…`;
          try {
            await api(`/api/apparel/quote/${res.quoteId}/artwork?token=${encodeURIComponent(res.uploadToken)}`, {
              method: "POST", body: files[i], headers: { "Content-Type": mimeFor(files[i]), "X-File-Name": encodeURIComponent(files[i].name) },
            });
          } catch (upErr) {
            failed.push(`${files[i].name} (${upErr.message})`);
          }
        }
        form.hidden = true;
        const done = $("[data-custom-done]");
        $("[data-quote-number]", done).textContent = res.number || "";
        if (failed.length) {
          done.insertAdjacentHTML("beforeend", `<p class="apparel-form-error">Some files didn't upload: ${esc(failed.join(", "))}. Reply to our email with these and we'll attach them to your request.</p>`);
        }
        done.hidden = false;
        done.focus();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (e2) {
        showError(e2.message);
        btn.disabled = false;
        btn.textContent = "Submit quote request";
      }
    });
  }

  updateBagCount();
  window.addEventListener("storage", (e) => { if (e.key === BAG_KEY) updateBagCount(); });
  const view = document.querySelector("[data-view]")?.dataset.view;
  ({ catalog: initCatalog, product: initProduct, cart: initCart, confirmed: initConfirmed, custom: initCustom })[view]?.();
})();
