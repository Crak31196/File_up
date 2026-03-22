import { supabaseAdmin } from "@replyforgeai/supabase-client";
export class AnalyticsService {
    async getDashboard(userId) {
        // Get total generations
        const { count: totalGenerations } = await supabaseAdmin
            .from("GenerationRequest")
            .select("*", { count: "exact", head: true })
            .eq("userId", userId);
        // Get total saved replies
        const { count: totalSavedReplies } = await supabaseAdmin
            .from("SavedReply")
            .select("*", { count: "exact", head: true })
            .eq("userId", userId);
        // Get average score
        const { data: scores } = await supabaseAdmin
            .from("ScoreResult")
            .select("overallScore")
            .eq("userId", userId);
        const avgScore = scores && scores.length > 0
            ? Math.round(scores.reduce((sum, s) => sum + (s.overallScore || 0), 0) / scores.length)
            : 0;
        // Get top performers (highest engagement)
        const { data: topReplies } = await supabaseAdmin
            .from("SavedReply")
            .select("replyText, likes, retweets, replies, quotes")
            .eq("userId", userId)
            .eq("wasPublished", true)
            .order("likes", { ascending: false })
            .limit(5);
        return {
            totalGenerations: totalGenerations || 0,
            totalPublished: totalSavedReplies || 0,
            averageScore: avgScore,
            topPerformers: topReplies || []
        };
    }
    async getPerformance(userId) {
        const { data: published } = await supabaseAdmin
            .from("SavedReply")
            .select("likes, retweets, replies, quotes")
            .eq("userId", userId)
            .eq("wasPublished", true);
        if (!published || published.length === 0) {
            return {
                totalEngagements: 0,
                averageEngagementPerReply: 0,
                totalLikes: 0,
                totalRetweets: 0,
                totalReplies: 0
            };
        }
        const totalLikes = published.reduce((sum, r) => sum + (r.likes || 0), 0);
        const totalRetweets = published.reduce((sum, r) => sum + (r.retweets || 0), 0);
        const totalReplies = published.reduce((sum, r) => sum + (r.replies || 0), 0);
        const totalEngagements = totalLikes + totalRetweets + totalReplies;
        const avgEngagement = Math.round(totalEngagements / published.length);
        return {
            totalEngagements,
            averageEngagementPerReply: avgEngagement,
            totalLikes,
            totalRetweets,
            totalReplies,
            totalRepliesPublished: published.length
        };
    }
    async getLearning(userId) {
        const profile = await this.getLearningProfile(userId);
        return {
            themes: profile.topThemes || [],
            angles: profile.topAngled || [],
            tones: profile.topTones || [],
            lastUpdated: profile.lastAnalyzedAt
        };
    }
    async getBestTimes(userId) {
        // This would require timestamp analysis of user's best-performing published replies
        // For now, return placeholder
        return {
            bestHours: [9, 14, 19], // Example EST hours
            bestDaysOfWeek: ["Tuesday", "Wednesday", "Thursday"],
            timezone: "UTC"
        };
    }
    async getTopContent(userId) {
        const { data: topReplies } = await supabaseAdmin
            .from("SavedReply")
            .select("replyText, likes, retweets, replies, quotes, publishedAt")
            .eq("userId", userId)
            .eq("wasPublished", true)
            .order("likes", { ascending: false })
            .limit(10);
        return {
            topReplies: (topReplies || []).map(r => ({
                text: r.replyText,
                engagement: (r.likes || 0) + (r.retweets || 0) + (r.replies || 0),
                likes: r.likes || 0,
                retweets: r.retweets || 0,
                replies: r.replies || 0,
                publishedAt: r.publishedAt
            }))
        };
    }
    async getMemory(userId) {
        const profile = await this.getLearningProfile(userId);
        return {
            embeddings: profile.memoryEmbeddings || [],
            lastEmbedded: profile.lastAnalyzedAt,
            totalEmbeddings: (profile.memoryEmbeddings || []).length
        };
    }
    async summarizeMemory(userId, input) {
        // Get top-performing patterns and compress memory
        const { topThemes, topAngled, topTones } = await this.getLearningProfile(userId);
        return {
            summary: `Top themes: ${topThemes?.join(", ")}. Best angles: ${topAngled?.join(", ")}. Effective tones: ${topTones?.join(", ")}.`,
            compressed: true
        };
    }
    async getLearningProfile(userId) {
        const { data } = await supabaseAdmin
            .from("UserLearningProfile")
            .select("*")
            .eq("userId", userId)
            .single();
        if (!data) {
            // Create new profile
            const newProfile = {
                userId,
                topThemes: [],
                topAngled: [],
                topTones: [],
                memoryEmbeddings: [],
                lastAnalyzedAt: null
            };
            await supabaseAdmin.from("UserLearningProfile").insert(newProfile);
            return newProfile;
        }
        return data;
    }
    async updateLearningProfile(userId, themes, angles, tones) {
        return await supabaseAdmin
            .from("UserLearningProfile")
            .update({
            topThemes: themes,
            topAngled: angles,
            topTones: tones,
            lastAnalyzedAt: new Date().toISOString()
        })
            .eq("userId", userId)
            .select()
            .single();
    }
}
