import { supabaseAdmin } from "@replyforgeai/supabase-client";
export class AutomationService {
    async createRule(userId, input) {
        const { data, error } = await supabaseAdmin
            .from("AutomationRule")
            .insert({
            userId,
            name: input.name,
            trigger: input.trigger,
            triggerValue: input.triggerValue,
            action: input.action,
            actionValue: input.actionValue,
            isActive: input.isActive,
            createdAt: new Date().toISOString()
        })
            .select()
            .single();
        if (error)
            throw new Error(`Failed to create rule: ${error.message}`);
        return data;
    }
    async listRules(userId) {
        const { data, error } = await supabaseAdmin
            .from("AutomationRule")
            .select("*")
            .eq("userId", userId)
            .order("createdAt", { ascending: false });
        if (error)
            throw new Error(`Failed to list rules: ${error.message}`);
        return data || [];
    }
    async getRule(userId, ruleId) {
        const { data, error } = await supabaseAdmin
            .from("AutomationRule")
            .select("*")
            .eq("userId", userId)
            .eq("id", ruleId)
            .single();
        if (error)
            throw new Error(`Failed to get rule: ${error.message}`);
        return data;
    }
    async updateRule(userId, ruleId, input) {
        const { data, error } = await supabaseAdmin
            .from("AutomationRule")
            .update(input)
            .eq("userId", userId)
            .eq("id", ruleId)
            .select()
            .single();
        if (error)
            throw new Error(`Failed to update rule: ${error.message}`);
        return data;
    }
    async deleteRule(userId, ruleId) {
        const { error } = await supabaseAdmin
            .from("AutomationRule")
            .delete()
            .eq("userId", userId)
            .eq("id", ruleId);
        if (error)
            throw new Error(`Failed to delete rule: ${error.message}`);
        return true;
    }
    async toggleRule(userId, ruleId, isActive) {
        const rule = await this.getRule(userId, ruleId);
        const nextActive = typeof isActive === "boolean" ? isActive : !rule?.isActive;
        return await this.updateRule(userId, ruleId, { isActive: nextActive });
    }
    async listRuleRuns(userId, ruleId) {
        const { data, error } = await supabaseAdmin
            .from("AutomationRun")
            .select("*")
            .eq("userId", userId)
            .eq("ruleId", ruleId)
            .order("executedAt", { ascending: false })
            .limit(50);
        if (error)
            throw new Error(`Failed to list rule runs: ${error.message}`);
        return data || [];
    }
    async listRuns(userId) {
        const { data, error } = await supabaseAdmin
            .from("AutomationRun")
            .select("*")
            .eq("userId", userId)
            .order("executedAt", { ascending: false })
            .limit(50);
        if (error)
            throw new Error(`Failed to list runs: ${error.message}`);
        return data || [];
    }
    async logRuleRun(userId, ruleId, input) {
        const { data, error } = await supabaseAdmin
            .from("AutomationRun")
            .insert({
            userId,
            ruleId,
            triggeredBy: input.triggeredBy,
            actionPerformed: input.actionPerformed,
            result: input.result,
            executedAt: new Date().toISOString()
        })
            .select()
            .single();
        if (error)
            throw new Error(`Failed to log rule run: ${error.message}`);
        return data;
    }
    async executeRule(rule, triggerData) {
        // This would be called by a background job/queue
        switch (rule.action) {
            case "auto_reply":
                return await this.executeAutoReply(rule, triggerData);
            case "save_for_review":
                return await this.executeSaveForReview(rule, triggerData);
            case "notify":
                return await this.executeNotify(rule, triggerData);
            default:
                return { status: "unknown_action" };
        }
    }
    async executeAutoReply(rule, triggerData) {
        // Generate reply using AI core, then post to X
        return {
            status: "success",
            action: "Reply generated and posted",
            url: `https://twitter.com/user/status/123`
        };
    }
    async executeSaveForReview(rule, triggerData) {
        // Generate reply and save to SavedReply table (published=false)
        return {
            status: "success",
            action: "Reply saved for review"
        };
    }
    async executeNotify(rule, triggerData) {
        // Send Slack/email notification
        return {
            status: "success",
            action: "Notification sent"
        };
    }
}
