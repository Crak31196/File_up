import { supabaseAdmin } from "@replyforgeai/supabase-client";
export class TrendsService {
    async getTrends() {
        // In production, this would call an external trend API (e.g., Trends24, GetDaytrends, or X API)
        // For now, return example trending topics
        return [
            {
                keyword: "#AIRevolution",
                mentions: 45000,
                growth: 12,
                sentiment: "positive",
                relevanceScore: 0.92
            },
            {
                keyword: "prompt engineering",
                mentions: 28000,
                growth: 8,
                sentiment: "neutral",
                relevanceScore: 0.85
            },
            {
                keyword: "TypeScript performance",
                mentions: 18500,
                growth: 5,
                sentiment: "positive",
                relevanceScore: 0.78
            },
            {
                keyword: "#ProductHunt",
                mentions: 62000,
                growth: 15,
                sentiment: "positive",
                relevanceScore: 0.88
            }
        ];
    }
    async getTrendOpportunities(userId) {
        // Get user's personas and find matching trends
        const { data: personas } = await supabaseAdmin
            .from("Persona")
            .select("*")
            .eq("userId", userId)
            .limit(5);
        if (!personas || personas.length === 0) {
            return [];
        }
        // Get current trends
        const trends = await this.getTrends();
        // For each persona, find relevant trends
        const opportunities = [];
        for (const persona of personas) {
            const audienceKeywords = (persona.targetAudience || "").split(",").map((k) => k.toLowerCase().trim());
            for (const trend of trends) {
                const trendLower = trend.keyword.toLowerCase();
                const isRelevant = audienceKeywords.some((k) => trendLower.includes(k));
                if (isRelevant || trend.relevanceScore > 0.85) {
                    // Store TrendMatch
                    await supabaseAdmin.from("TrendMatch").insert({
                        userId,
                        personaId: persona.id,
                        trend: trend.keyword,
                        mentions: trend.mentions,
                        growth: trend.growth,
                        relevanceScore: trend.relevanceScore,
                        opportunityScore: this.calculateOpportunityScore(trend, persona),
                        discoveredAt: new Date().toISOString()
                    }).select().single();
                    opportunities.push({
                        trend: trend.keyword,
                        personaName: persona.name,
                        mentions: trend.mentions,
                        growth: trend.growth,
                        opportunityScore: this.calculateOpportunityScore(trend, persona),
                        suggestedAngle: this.suggestAngle(trend, persona)
                    });
                }
            }
        }
        return opportunities.slice(0, 10); // Top 10 opportunities
    }
    async generateFromTrend(userId, input) {
        // Get persona
        const { data: persona } = await supabaseAdmin
            .from("Persona")
            .select("*")
            .eq("userId", userId)
            .eq("id", input.personaId)
            .single();
        if (!persona)
            throw new Error("Persona not found");
        // In production, call AI core to generate reply based on trend + persona + angle
        return {
            trend: input.trend,
            personaName: persona.name,
            suggestedReply: `Interesting take on ${input.trend}. Here's my perspective as ${persona.name}...`,
            angle: input.angle,
            generatedAt: new Date().toISOString()
        };
    }
    async recordTrendMatch(userId, trendMatch) {
        const { data, error } = await supabaseAdmin
            .from("TrendMatch")
            .insert({
            userId,
            trend: trendMatch.trend,
            personaId: trendMatch.personaId,
            relevanceScore: trendMatch.relevanceScore,
            opportunityScore: trendMatch.opportunityScore,
            discoveredAt: new Date().toISOString()
        })
            .select()
            .single();
        if (error)
            throw new Error(`Failed to record trend match: ${error.message}`);
        return data;
    }
    async getTrendHistory(userId, limit = 20) {
        const { data, error } = await supabaseAdmin
            .from("TrendMatch")
            .select("*")
            .eq("userId", userId)
            .order("discoveredAt", { ascending: false })
            .limit(limit);
        if (error)
            throw new Error(`Failed to get trend history: ${error.message}`);
        return data || [];
    }
    calculateOpportunityScore(trend, persona) {
        // Simple scoring: growth + sentiment + relevance
        const growthScore = Math.min(trend.growth / 20, 1) * 0.3; // 0-30%
        const sentimentScore = trend.sentiment === "positive" ? 0.4 : 0.2; // Positive trends better
        const relevanceScore = trend.relevanceScore * 0.3; // 0-30%
        return Math.round((growthScore + sentimentScore + relevanceScore) * 100) / 100;
    }
    suggestAngle(trend, persona) {
        // Generate a suggested angle for how the persona could approach this trend
        const angles = [
            `${persona.name}'s take on ${trend.keyword}`,
            `Why ${trend.keyword} matters to ${persona.targetAudience}`,
            `Building with ${trend.keyword} in mind`,
            `The future of ${trend.keyword}: A thread`,
            `Unpopular opinion about ${trend.keyword}`
        ];
        return angles[Math.floor(Math.random() * angles.length)];
    }
}
