import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-02-24.acacia"
});

export const STRIPE_PRODUCTS = {
  GOLD: "prod_gold_monthly",     // $10/mo or $100/yr
  PLATINUM: "prod_platinum_monthly", // $25/mo or $250/yr
  DIAMOND: "prod_diamond_monthly"   // $100/mo or $1000/yr
};

export async function createCustomer(userId: string, email: string) {
  return stripe.customers.create({
    email,
    metadata: { userId }
  });
}

export async function createCheckoutSession(
  customerId: string,
  priceId: string,
  returnUrl: string
) {
  return stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: returnUrl,
    cancel_url: returnUrl
  });
}

export async function getSubscription(subscriptionId: string) {
  return stripe.subscriptions.retrieve(subscriptionId);
}

export async function cancelSubscription(subscriptionId: string) {
  return stripe.subscriptions.cancel(subscriptionId);
}

export { stripe, Stripe };
