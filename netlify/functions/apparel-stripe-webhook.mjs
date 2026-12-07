import { fail, json } from "../lib/apparel/http.mjs";
import { data, getJSON, listJSON, setJSON } from "../lib/apparel/store.mjs";
import { getStripe } from "../lib/apparel/stripe.mjs";

const log = (order, event) => (order.history ||= []).push({ at: new Date().toISOString(), event });

async function markPaid(session) {
  const order = await getJSON(`orders/${session.metadata?.order_id}`);
  if (!order) return;
  if (order.status !== "pending_payment" && order.status !== "expired") return;
  if (session.payment_status !== "paid") return;

  const shipping = session.collected_information?.shipping_details || session.shipping_details || {};
  order.status = "paid";
  order.paidAt = new Date().toISOString();
  order.customer = {
    email: session.customer_details?.email || "",
    name: session.customer_details?.name || "",
    phone: session.customer_details?.phone || "",
  };
  order.shippingName = shipping.name || order.customer.name;
  order.shippingAddress = shipping.address || session.customer_details?.address || null;
  order.tax = session.total_details?.amount_tax || 0;
  order.total = session.amount_total ?? order.total;
  order.stripe = { ...order.stripe, paymentIntent: session.payment_intent, customer: session.customer };
  log(order, "Payment received");
  await setJSON(`orders/${order.id}`, order);

  if (order.discountCode) {
    const discount = await getJSON(`discounts/${order.discountCode}`);
    if (discount) {
      discount.redemptions = (discount.redemptions || 0) + 1;
      await setJSON(`discounts/${order.discountCode}`, discount);
    }
  }
}

async function markOrder(orderId, from, to, note) {
  const order = orderId && (await getJSON(`orders/${orderId}`));
  if (!order || !from.includes(order.status)) return;
  order.status = to;
  log(order, note);
  await setJSON(`orders/${order.id}`, order);
}

async function markQuoteInvoice(invoice, status) {
  const quoteId = invoice.metadata?.quote_id;
  const quote = quoteId && (await getJSON(`quotes/${quoteId}`));
  if (!quote) return;
  quote.invoice = { ...(quote.invoice || {}), status };
  if (status === "paid") quote.status = "paid";
  (quote.history ||= []).push({ at: new Date().toISOString(), event: `Invoice ${status}` });
  await setJSON(`quotes/${quote.id}`, quote);
}

export default async (req) => {
  if (req.method !== "POST") return fail(405, "Method not allowed");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return fail(503, "Webhook not configured.");

  const signature = req.headers.get("stripe-signature");
  const payload = await req.text();
  let event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch {
    return fail(400, "Invalid signature.");
  }

  const marker = `events/${event.id}`;
  if (await getJSON(marker)) return json(200, { received: true, duplicate: true });

  const obj = event.data.object;
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await markPaid(obj);
      break;
    case "checkout.session.async_payment_failed":
      await markOrder(obj.metadata?.order_id, ["pending_payment"], "payment_failed", "Payment failed");
      break;
    case "checkout.session.expired":
      await markOrder(obj.metadata?.order_id, ["pending_payment"], "expired", "Checkout expired");
      break;
    case "charge.refunded": {
      const orderId = obj.metadata?.order_id
        || (await listJSON("orders/")).find((o) => o.stripe?.paymentIntent === obj.payment_intent)?.id;
      if (obj.refunded) await markOrder(orderId, ["paid", "in_production", "shipped", "delivered"], "refunded", "Refunded in Stripe");
      break;
    }
    case "invoice.paid":
      await markQuoteInvoice(obj, "paid");
      break;
    case "invoice.voided":
      await markQuoteInvoice(obj, "void");
      break;
    default:
      break;
  }

  await data().setJSON(marker, { type: event.type, at: new Date().toISOString() }, { onlyIfNew: true });
  return json(200, { received: true });
};

export const config = { path: "/api/apparel/stripe-webhook" };
