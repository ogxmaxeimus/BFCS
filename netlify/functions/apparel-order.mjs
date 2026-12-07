import { fail, handleError, json } from "../lib/apparel/http.mjs";
import { getJSON } from "../lib/apparel/store.mjs";
import { getStripe } from "../lib/apparel/stripe.mjs";

/** Order confirmation lookup. Possession of the Checkout session id is the credential. */
export default async (req) => {
  if (req.method !== "GET") return fail(405, "Method not allowed");
  try {
    const sessionId = new URL(req.url).searchParams.get("session_id") || "";
    if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return fail(400, "Invalid order reference.");
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    const order = session.metadata?.order_id ? await getJSON(`orders/${session.metadata.order_id}`) : null;
    if (!order) return fail(404, "Order not found.");

    const paid = session.payment_status === "paid" || order.status !== "pending_payment";
    return json(200, {
      ok: true,
      order: {
        number: order.number,
        status: paid && order.status === "pending_payment" ? "paid" : order.status,
        email: session.customer_details?.email || order.customer?.email || "",
        items: order.items.map(({ name, color, size, qty, unitPrice, lineTotal, image, silhouette, hex }) => ({ name, color, size, qty, unitPrice, lineTotal, image, silhouette, hex })),
        subtotal: order.subtotal,
        discount: order.discount,
        shipping: order.shipping,
        tax: session.total_details?.amount_tax ?? order.tax ?? 0,
        total: session.amount_total ?? order.total,
        tracking: order.fulfillment?.tracking || [],
      },
    });
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: "/api/apparel/order" };
