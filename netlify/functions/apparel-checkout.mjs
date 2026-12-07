import { fail, handleError, json, newId, readJson, shortNumber, siteOrigin } from "../lib/apparel/http.mjs";
import { priceCart } from "../lib/apparel/pricing.mjs";
import { getSettings, setJSON } from "../lib/apparel/store.mjs";
import { BRAND, getStripe } from "../lib/apparel/stripe.mjs";

export default async (req) => {
  if (req.method !== "POST") return fail(405, "Method not allowed");
  try {
    const stripe = getStripe();
    const body = await readJson(req);
    const priced = await priceCart(body.items, body.discountCode);
    if (priced.discount.error) return fail(400, priced.discount.error);
    const settings = await getSettings();
    const origin = siteOrigin(req);

    const order = {
      id: newId("ord_"),
      number: shortNumber("BF"),
      createdAt: new Date().toISOString(),
      status: "pending_payment",
      items: priced.lines,
      subtotal: priced.subtotal,
      discountCode: priced.discount.code,
      discount: priced.discount.amount,
      shipping: priced.shipping,
      tax: 0,
      total: priced.total,
      costSnapshot: priced.costs,
      customer: {},
      fulfillment: { status: "unsubmitted", tracking: [] },
      history: [{ at: new Date().toISOString(), event: "Checkout started" }],
    };

    let discounts;
    if (priced.discount.amount > 0) {
      const coupon = await stripe.coupons.create(
        { amount_off: priced.discount.amount, currency: "usd", duration: "once", max_redemptions: 1, name: priced.discount.code },
        { idempotencyKey: `coupon-${order.id}` },
      );
      discounts = [{ coupon: coupon.id }];
    }

    const toAbsolute = (src) => (src && src.startsWith("/") ? `${origin}${src}` : src);
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        client_reference_id: order.id,
        metadata: { order_id: order.id, order_number: order.number },
        payment_intent_data: {
          metadata: { order_id: order.id, order_number: order.number },
          description: `${BRAND} order ${order.number}`,
        },
        line_items: priced.lines.map((l) => ({
          quantity: l.qty,
          price_data: {
            currency: "usd",
            unit_amount: l.unitPrice,
            product_data: {
              name: l.name,
              description: `${l.color} / ${l.size}`,
              ...(l.image && toAbsolute(l.image).startsWith("https://") ? { images: [toAbsolute(l.image)] } : {}),
            },
          },
        })),
        discounts,
        shipping_address_collection: { allowed_countries: settings.shippingCountries },
        shipping_options: [{
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: priced.shipping === 0 ? "Complimentary standard shipping" : "Standard shipping",
            fixed_amount: { amount: priced.shipping, currency: "usd" },
            delivery_estimate: { minimum: { unit: "business_day", value: 5 }, maximum: { unit: "business_day", value: 12 } },
          },
        }],
        phone_number_collection: { enabled: true },
        ...(process.env.STRIPE_AUTOMATIC_TAX === "true" ? { automatic_tax: { enabled: true } } : {}),
        custom_text: {
          submit: { message: `Each piece is made to order by ${BRAND}. Please allow production time before shipping.` },
        },
        success_url: `${origin}/apparel/confirmed?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/apparel/cart`,
      },
      { idempotencyKey: `checkout-${order.id}` },
    );

    order.stripe = { sessionId: session.id };
    await setJSON(`orders/${order.id}`, order);
    return json(200, { ok: true, url: session.url });
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: "/api/apparel/checkout" };
