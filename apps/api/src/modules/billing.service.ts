import { stripe } from "@replyforgeai/stripe-client";
import { supabaseAdmin } from "@replyforgeai/supabase-client";
import type Stripe from "stripe";

export class BillingService {
  async createCheckoutSession(userId: string, priceId: string) {
    // Get or create Stripe customer
    const { data: user } = await supabaseAdmin
      .from("User")
      .select("customerId, email")
      .eq("id", userId)
      .single();

    let customerId = user?.customerId;

    if (!customerId) {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user?.email || `user_${userId}@replyforgeai.com`,
        metadata: { userId }
      });
      customerId = customer.id;

      // Save to database
      await supabaseAdmin
        .from("User")
        .update({ customerId })
        .eq("id", userId);
    }

    const appUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/pricing?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/pricing?checkout=cancelled`,
      metadata: { userId }
    });

    return session;
  }

  async cancelSubscription(subscriptionId: string) {
    return await stripe.subscriptions.cancel(subscriptionId);
  }

  async handleStripeWebhook(event: Stripe.Event) {
    const eventId = event.id;

    // Check if we already processed this event
    const { data: existingEvent } = await supabaseAdmin
      .from("StripeEvent")
      .select("id")
      .eq("stripeEventId", eventId)
      .single();

    if (existingEvent) {
      return; // Already processed
    }

    // Save event
    const { error: insertEventError } = await supabaseAdmin
      .from("StripeEvent")
      .insert({
        stripeEventId: eventId,
        eventType: event.type,
        customerId: typeof (event.data?.object as any)?.customer === "string"
          ? (event.data.object as any).customer
          : null,
        subscriptionId: typeof (event.data?.object as any)?.id === "string"
          ? (event.data.object as any).id
          : null,
        data: JSON.stringify(event)
      });

    if (insertEventError) {
      throw new Error(`Failed to persist webhook event: ${insertEventError.message}`);
    }

    // Handle subscription events
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        // Update user subscription tier based on price
        const priceId = sub.items.data[0]?.price?.id;
        const tier = this.getTierFromPrice(priceId || "");

        const { data: customer } = await supabaseAdmin
          .from("User")
          .select("id")
          .eq("customerId", typeof sub.customer === "string" ? sub.customer : "")
          .single();

        if (customer) {
          await supabaseAdmin
            .from("User")
            .update({
              subscriptionTier: tier,
              subscriptionId: sub.id
            })
            .eq("id", customer.id);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const { data: customer } = await supabaseAdmin
          .from("User")
          .select("id")
          .eq("customerId", typeof sub.customer === "string" ? sub.customer : "")
          .single();

        if (customer) {
          await supabaseAdmin
            .from("User")
            .update({
              subscriptionTier: "FREE",
              subscriptionId: null
            })
            .eq("id", customer.id);
        }
        break;
      }

      case "charge.failed": {
        const charge = event.data.object as Stripe.Charge;
        const chargeUserId = charge.metadata?.userId;
        if (!chargeUserId) {
          break;
        }

        // Log safety event
        await supabaseAdmin
          .from("SafetyEvent")
          .insert({
            userId: chargeUserId,
            eventType: "payment_failed",
            severity: "medium",
            description: `Charge failed: ${charge.failure_message || "unknown"}`
          });
        break;
      }
    }

    // Mark as processed
    await supabaseAdmin
      .from("StripeEvent")
      .update({ processed: true })
      .eq("stripeEventId", eventId);
  }

  private getTierFromPrice(priceId: string): string {
    const normalized = (priceId || "").toLowerCase();
    if (normalized.includes("gold")) return "GOLD";
    if (normalized.includes("platinum")) return "PLATINUM";
    if (normalized.includes("diamond")) return "DIAMOND";
    return "FREE";
  }
}

