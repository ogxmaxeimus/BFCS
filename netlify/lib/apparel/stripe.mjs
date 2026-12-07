import Stripe from "stripe";
import { HttpError } from "./http.mjs";

let client;

export function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new HttpError(503, "Online checkout is not available yet. Please contact the studio to order.");
  }
  client ||= new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

export const BRAND = "Brandon Fonville Creative Studios";
