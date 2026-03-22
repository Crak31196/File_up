"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4010";

type Plan = {
  tier: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  stripeMonthlyPriceId: string | null;
  stripeYearlyPriceId: string | null;
  entitlements: Record<string, unknown>;
};

export default function PricingPage() {
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [userId, setUserId] = useState("user_dev");

  useEffect(() => {
    void loadPlans();
  }, []);

  async function loadPlans() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/v1/plans`);
      if (!response.ok) {
        throw new Error(`Failed to load plans: ${response.status}`);
      }
      const data = (await response.json()) as Plan[];
      setPlans(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load plans");
    } finally {
      setLoading(false);
    }
  }

  async function checkout(plan: Plan) {
    const priceId = billingCycle === "monthly" ? plan.stripeMonthlyPriceId : plan.stripeYearlyPriceId;
    if (!priceId) return;

    setCheckoutLoading(plan.tier);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/v1/billing/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId
        },
        body: JSON.stringify({ priceId })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error?.message ?? `Checkout failed (${response.status})`);
      }

      const payload = await response.json();
      const checkoutUrl: string | undefined = payload?.sessionUrl ?? payload?.url;
      if (!checkoutUrl) {
        throw new Error("Checkout URL missing from API response");
      }

      window.location.href = checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setCheckoutLoading(null);
    }
  }

  return (
    <main className="app-main">
      <section className="hero" style={{ marginBottom: "20px" }}>
        <h1>Pick the Right Growth Tier for Your Reply Workflow</h1>
        <p>Start free, test your engine, then move up for higher throughput and deeper automation.</p>
      </section>

      <section className="panel" style={{ marginBottom: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          <div>
            <h2 className="section-title">Billing Setup</h2>
            <p className="section-copy">Use local user id to test checkout wiring from this screen.</p>
          </div>
          <div className="pill-toggle">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`toggle-btn ${billingCycle === "monthly" ? "active" : ""}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`toggle-btn ${billingCycle === "yearly" ? "active" : ""}`}
            >
              Yearly
            </button>
          </div>
        </div>

        <section style={{ maxWidth: 420, marginTop: 12 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 6, color: "#374151" }}>
            User Id (dev/local auth)
          </label>
          <input className="input" value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="user_dev" />
        </section>
      </section>

      {loading && <p className="section-copy" style={{ textAlign: "center" }}>Loading plans...</p>}
      {error && <div className="error-banner" style={{ marginBottom: "12px" }}>{error}</div>}

      <section className="pricing-grid">
        {(plans ?? []).map((plan) => {
          const price = billingCycle === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
          const isFree = plan.tier === "FREE";
          const isPopular = plan.tier === "PLATINUM";

          return (
            <article key={plan.tier} className={`price-card ${isPopular ? "featured" : ""}`}>
              {isPopular && (
                <span
                  style={{
                    position: "absolute",
                    top: -10,
                    right: 12,
                    background: "#1b4fd8",
                    color: "#fff",
                    borderRadius: 999,
                    fontSize: 11,
                    padding: "4px 10px",
                    fontWeight: 700
                  }}
                >
                  Recommended
                </span>
              )}

              <h2 style={{ fontSize: 20, marginBottom: 6 }}>{plan.name}</h2>
              <p style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1, marginBottom: 10 }}>
                {isFree ? "$0" : `$${price}`}
                {!isFree && (
                  <span style={{ fontSize: 14, color: "#5f6f8e", marginLeft: 5 }}>
                    / {billingCycle === "monthly" ? "mo" : "yr"}
                  </span>
                )}
              </p>

              <ul style={{ listStyle: "none", display: "grid", gap: 7, marginBottom: "16px" }}>
                {Object.entries(plan.entitlements)
                  .slice(0, 7)
                  .map(([key, value]) => (
                    <li key={key} style={{ color: "#374151", fontSize: 13 }}>{renderEntitlement(key, value)}</li>
                  ))}
              </ul>

              <button
                className="cta"
                onClick={() => checkout(plan)}
                disabled={isFree || checkoutLoading === plan.tier || !userId.trim()}
                style={{
                  background: isFree ? "#cfd7ea" : undefined,
                  boxShadow: isFree ? "none" : undefined,
                  color: isFree ? "#4f5f80" : undefined
                }}
              >
                {isFree ? "Current Free Plan" : checkoutLoading === plan.tier ? "Redirecting..." : `Upgrade to ${plan.name}`}
              </button>
            </article>
          );
        })}
      </section>
    </main>
  );
}

function renderEntitlement(key: string, value: unknown): string {
  if (typeof value === "boolean") return `${value ? "Yes" : "No"} ${formatKey(key)}`;
  if (typeof value === "number") {
    if (value === -1) return `Unlimited ${formatKey(key)}`;
    return `${value} ${formatKey(key)}`;
  }
  return `${formatKey(key)}: ${String(value)}`;
}

function formatKey(key: string): string {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}
