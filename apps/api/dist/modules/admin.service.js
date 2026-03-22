import { supabaseAdmin } from "@replyforgeai/supabase-client";
export class AdminService {
    ADMIN_USERS = new Set(process.env.ADMIN_USER_IDS?.split(",") || []);
    async isAdmin(userId) {
        return this.ADMIN_USERS.has(userId);
    }
    async requireAdmin(userId) {
        const isAdmin = await this.isAdmin(userId);
        if (!isAdmin)
            throw new Error("Admin access required");
    }
    async getUsageStats() {
        // Total users
        const { count: totalUsers } = await supabaseAdmin
            .from("User")
            .select("*", { count: "exact", head: true });
        // Active users (last 30 days)
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        const { count: activeUsers } = await supabaseAdmin
            .from("GenerationRequest")
            .select("distinct userId", { count: "exact", head: true })
            .gt("createdAt", thirtyDaysAgo);
        // Total generations
        const { count: totalGenerations } = await supabaseAdmin
            .from("GenerationRequest")
            .select("*", { count: "exact", head: true });
        // Total API calls
        const { count: totalCalls } = await supabaseAdmin
            .from("GenerationRequest")
            .select("userId", { count: "exact", head: true });
        // Revenue by tier
        const { data: tiers } = await supabaseAdmin
            .from("User")
            .select("subscriptionTier")
            .neq("subscriptionTier", "FREE");
        const tierCounts = {};
        (tiers || []).forEach(user => {
            tierCounts[user.subscriptionTier] = (tierCounts[user.subscriptionTier] || 0) + 1;
        });
        return {
            totalUsers: totalUsers || 0,
            activeUsersLast30Days: activeUsers || 0,
            totalGenerations: totalGenerations || 0,
            totalApiCalls: totalCalls || 0,
            subscriptionBreakdown: tierCounts
        };
    }
    async getSafetyEvents(limit = 100) {
        const { data, error } = await supabaseAdmin
            .from("SafetyEvent")
            .select("*")
            .order("createdAt", { ascending: false })
            .limit(limit);
        if (error)
            throw new Error(`Failed to get safety events: ${error.message}`);
        return {
            totalEvents: data?.length || 0,
            events: (data || []).map(e => ({
                id: e.id,
                userId: e.userId,
                eventType: e.eventType,
                severity: e.severity,
                message: e.message,
                createdAt: e.createdAt
            })),
            severityBreakdown: {
                critical: (data || []).filter(e => e.severity === "critical").length,
                high: (data || []).filter(e => e.severity === "high").length,
                medium: (data || []).filter(e => e.severity === "medium").length,
                low: (data || []).filter(e => e.severity === "low").length
            }
        };
    }
    async getAuditLog(limit = 100) {
        // In a full system, this would track all admin actions
        // For now, we log important API calls
        const { data, error } = await supabaseAdmin
            .from("GenerationRequest")
            .select("userId, contentType, createdAt")
            .order("createdAt", { ascending: false })
            .limit(limit);
        if (error)
            throw new Error(`Failed to get audit log: ${error.message}`);
        return {
            totalEntries: data?.length || 0,
            entries: (data || []).map(entry => ({
                action: `Generated ${entry.contentType}`,
                userId: entry.userId,
                timestamp: entry.createdAt
            }))
        };
    }
    async getChangelog() {
        // Return version and feature changes
        return {
            entries: [
                {
                    version: "1.0.0",
                    date: "2024-01-15",
                    changes: [
                        "Initial MVP launch",
                        "Generation endpoints",
                        "Scoring system",
                        "Optimization engine"
                    ]
                },
                {
                    version: "1.1.0",
                    date: "2024-02-01",
                    changes: [
                        "X integration",
                        "Automation rules",
                        "Learning profiles",
                        "Trend analysis"
                    ]
                }
            ]
        };
    }
    async getUsersWithTier(tier) {
        const { data, error } = await supabaseAdmin
            .from("User")
            .select("id, email, subscriptionTier, createdAt")
            .eq("subscriptionTier", tier);
        if (error)
            throw new Error(`Failed to get users by tier: ${error.message}`);
        return data || [];
    }
    async getUserActivity(userId) {
        const { data, error } = await supabaseAdmin
            .from("GenerationRequest")
            .select("*")
            .eq("userId", userId)
            .order("createdAt", { ascending: false })
            .limit(50);
        if (error)
            throw new Error(`Failed to get user activity: ${error.message}`);
        return {
            totalRequests: data?.length || 0,
            requests: (data || []).map(r => ({
                id: r.id,
                type: r.contentType,
                status: r.status,
                createdAt: r.createdAt
            }))
        };
    }
    async bulkAction(action, userIds) {
        // Handle bulk admin actions (e.g., suspend users, reset usage counters)
        switch (action) {
            case "suspend":
                for (const userId of userIds) {
                    await supabaseAdmin
                        .from("User")
                        .update({ subscriptionTier: "SUSPENDED" })
                        .eq("id", userId);
                }
                return { success: true, action: "suspend", count: userIds.length };
            case "reset_usage":
                for (const userId of userIds) {
                    await supabaseAdmin
                        .from("User")
                        .update({ generationRequestsUsedToday: 0 })
                        .eq("id", userId);
                }
                return { success: true, action: "reset_usage", count: userIds.length };
            default:
                throw new Error(`Unknown bulk action: ${action}`);
        }
    }
}
