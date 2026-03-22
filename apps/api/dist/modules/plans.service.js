import { supabaseAdmin } from "@replyforgeai/supabase-client";
import { stripe } from "@replyforgeai/stripe-client";
export class PlansService {
    plans = [
        {
            tier: "FREE",
            name: "Free",
            monthlyPrice: 0,
            yearlyPrice: 0,
            stripeMonthlyPriceId: null,
            stripeYearlyPriceId: null,
            entitlements: {
                replyGenerationsPerDay: 10,
                tweetGenerationsPerDay: 1,
                basicScore: true,
                automation: false,
                cloudAnalytics: false,
                threads: false,
                threadsPerRolling30: 0,
                memeLibrary: false,
                grammarCorrection: false,
                advancedFactcheck: false,
            }
        },
        {
            tier: "GOLD",
            name: "Gold",
            monthlyPrice: 10,
            yearlyPrice: 100,
            stripeMonthlyPriceId: "price_gold_monthly",
            stripeYearlyPriceId: "price_gold_yearly",
            entitlements: {
                replyGenerationsPerDay: 100,
                tweetGenerationsPerDay: 10,
                basicScore: true,
                grammarCorrection: true,
                basicFactcheck: true,
                driveAnalysis: true,
                basicPersona: true,
                basicDashboard: true,
                automation: false,
                cloudAnalytics: false,
                threads: false,
                threadsPerRolling30: 0,
                memeLibrary: false,
            }
        },
        {
            tier: "PLATINUM",
            name: "Platinum",
            monthlyPrice: 25,
            yearlyPrice: 250,
            stripeMonthlyPriceId: "price_platinum_monthly",
            stripeYearlyPriceId: "price_platinum_yearly",
            entitlements: {
                replyGenerationsPerDay: -1, // unlimited
                tweetGenerationsPerDay: -1,
                allTones: true,
                advancedFactcheck: true,
                threadsPerRolling30: 5,
                cloudAnalytics: true,
                aiAccountAnalysis: true,
                memeLibrary: true,
                trendRadar: true,
                autoOptimizeLoop: true,
                learningSystem: true,
                abTestingLite: true,
            }
        },
        {
            tier: "DIAMOND",
            name: "Diamond",
            monthlyPrice: 100,
            yearlyPrice: 1000,
            stripeMonthlyPriceId: "price_diamond_monthly",
            stripeYearlyPriceId: "price_diamond_yearly",
            entitlements: {
                replyGenerationsPerDay: -1,
                tweetGenerationsPerDay: -1,
                threadsPerRolling30: 10,
                aiGeneratedImages: true,
                fullSmartAutomation: true,
                advancedAbTesting: true,
                priorityRouting: true,
                premiumSafetyControls: true,
                allTones: true,
                advancedFactcheck: true,
                cloudAnalytics: true,
            }
        }
    ];
    async getAllPlans() {
        return this.plans;
    }
    async getPlanByTier(tier) {
        return this.plans.find(p => p.tier === tier);
    }
    async getUserWithSubscription(userId) {
        // In production, use Prisma client for this
        // For now, return basic user data from Supabase
        const { data, error } = await supabaseAdmin
            .from("User")
            .select(`
        id,
        email,
        displayName,
        subscriptionTier,
        subscriptionId,
        customerId,
        createdAt
      `)
            .eq("id", userId)
            .single();
        if (error || !data) {
            return {
                id: userId,
                email: "user@example.com",
                subscriptionTier: "FREE",
                customerId: null,
                createdAt: new Date().toISOString()
            };
        }
        return data;
    }
    async getSubscription(userId) {
        const { data } = await supabaseAdmin
            .from("User")
            .select("subscriptionTier, subscriptionId, customerId")
            .eq("id", userId)
            .single();
        if (!data) {
            return { subscriptionTier: "FREE", subscriptionId: null, customerId: null };
        }
        // If user has Stripe subscription, fetch details
        if (data.subscriptionId) {
            try {
                const sub = await stripe.subscriptions.retrieve(data.subscriptionId);
                return {
                    subscriptionTier: data.subscriptionTier,
                    subscriptionId: data.subscriptionId,
                    customerId: data.customerId,
                    stripeSub: {
                        status: sub.status,
                        currentPeriodEnd: new Date(sub.current_period_end * 1000).toISOString(),
                        currentPeriodStart: new Date(sub.current_period_start * 1000).toISOString(),
                        cancelAtPeriodEnd: sub.cancel_at_period_end,
                    }
                };
            }
            catch (e) {
                // Stripe failed; return cached tier
                return {
                    subscriptionTier: data.subscriptionTier,
                    subscriptionId: data.subscriptionId,
                    customerId: data.customerId
                };
            }
        }
        return {
            subscriptionTier: data.subscriptionTier,
            subscriptionId: null,
            customerId: data.customerId
        };
    }
    async checkEntitlement(userId, feature) {
        const user = await this.getUserWithSubscription(userId);
        const plan = await this.getPlanByTier(user.subscriptionTier);
        if (!plan)
            return false;
        return plan.entitlements[feature] === true;
    }
    async checkUsageLimit(userId, limitType) {
        const user = await this.getUserWithSubscription(userId);
        const plan = await this.getPlanByTier(user.subscriptionTier);
        if (!plan)
            return false;
        const limit = plan.entitlements[limitType];
        if (limit === -1)
            return true; // unlimited
        // Get today's count
        const today = new Date().toISOString().split('T')[0];
        const { data, error } = await supabaseAdmin
            .from("GenerationRequest")
            .select("id", { count: "exact" })
            .eq("userId", userId)
            .eq("contentType", limitType === "replyGenerationsPerDay" ? "REPLY" : "TWEET")
            .gte("createdAt", `${today}T00:00:00`);
        const count = data?.length || 0;
        return count < limit;
    }
}
