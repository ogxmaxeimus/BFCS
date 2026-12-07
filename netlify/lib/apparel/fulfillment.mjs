import { HttpError } from "./http.mjs";
import { data, del } from "./store.mjs";

/**
 * Fulfillment providers share one interface:
 *   status()            -> { id, label, automated, configured, note }
 *   submit(order)       -> { reference, packet }
 *
 * "manual" is the only operational provider. It builds a supplier packet the studio
 * enters into the supplier dashboard by hand, then records the supplier reference.
 *
 * "supplier-api" is reserved for an official supplier API. It is intentionally
 * unimplemented until the supplier's official documentation and authorization are confirmed;
 * no endpoints are assumed here.
 */
const providers = {
  manual: {
    status: () => ({
      id: "manual", label: "Manual submission", automated: false, configured: true,
      note: "Copy the supplier packet into the supplier dashboard, then record the supplier order reference.",
    }),
    async submit(order, { reference } = {}) {
      return { reference: reference || "", packet: buildPacket(order) };
    },
  },
  "supplier-api": {
    status: () => ({
      id: "supplier-api", label: "Supplier API", automated: true, configured: false,
      note: "Not implemented. Awaiting the supplier's official API documentation and authorization.",
    }),
    async submit() {
      throw new HttpError(501, "Automated supplier submission is not implemented yet. Use manual submission.");
    },
  },
};

export function activeProvider() {
  const id = process.env.FULFILLMENT_PROVIDER || "manual";
  return providers[id] ? { id, ...providers[id] } : { id: "manual", ...providers.manual };
}

export function providerStatuses() {
  return Object.values(providers).map((p) => p.status());
}

export function buildPacket(order) {
  const a = order.shippingAddress || {};
  return {
    orderNumber: order.number,
    shipTo: {
      name: order.shippingName || order.customer?.name || "",
      line1: a.line1 || "", line2: a.line2 || "", city: a.city || "", state: a.state || "",
      postalCode: a.postal_code || "", country: a.country || "",
      phone: order.customer?.phone || "",
    },
    items: (order.costSnapshot || []).map((c) => ({
      supplierProductId: c.supplierProductId || "(not mapped)",
      supplierSku: c.supplierSku || "(not mapped)",
      color: c.color, size: c.size, qty: c.qty,
    })),
    note: "Ship with neutral packaging. No supplier branding or invoices in the parcel.",
  };
}

/**
 * Exactly-once guard: the lock key is created with onlyIfNew, so concurrent or repeated
 * submissions for the same order cannot both proceed.
 */
export async function submitOnce(order, opts) {
  if (order.status !== "paid" && order.status !== "in_production") {
    throw new HttpError(409, "Only paid orders can be sent for fulfillment.");
  }
  if (order.fulfillment?.status === "submitted") throw new HttpError(409, "This order was already submitted.");

  const lockKey = `locks/fulfill/${order.id}`;
  const lock = await data().setJSON(lockKey, { at: new Date().toISOString() }, { onlyIfNew: true });
  if (!lock.modified) throw new HttpError(409, "A submission for this order already exists.");

  const provider = activeProvider();
  try {
    const result = await provider.submit(order, opts);
    return { provider: provider.id, ...result };
  } catch (err) {
    await del(lockKey);
    throw err;
  }
}

export async function releaseLock(orderId) {
  await del(`locks/fulfill/${orderId}`);
}
