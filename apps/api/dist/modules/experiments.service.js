import { supabaseAdmin } from "@replyforgeai/supabase-client";
export class ExperimentsService {
    async createExperiment(userId, input) {
        const { data, error } = await supabaseAdmin
            .from("Experiment")
            .insert({
            userId,
            name: input.name,
            description: input.description,
            hypothesis: input.hypothesis,
            duration: input.duration,
            targetMetric: input.targetMetric,
            status: "DRAFT",
            createdAt: new Date().toISOString()
        })
            .select()
            .single();
        if (error)
            throw new Error(`Failed to create experiment: ${error.message}`);
        return data;
    }
    async listExperiments(userId) {
        const { data, error } = await supabaseAdmin
            .from("Experiment")
            .select("*")
            .eq("userId", userId)
            .order("createdAt", { ascending: false });
        if (error)
            throw new Error(`Failed to list experiments: ${error.message}`);
        return data || [];
    }
    async getExperiment(userId, experimentId) {
        const { data, error } = await supabaseAdmin
            .from("Experiment")
            .select("*")
            .eq("userId", userId)
            .eq("id", experimentId)
            .single();
        if (error)
            throw new Error(`Failed to get experiment: ${error.message}`);
        return data;
    }
    async addVariant(userId, experimentId, input) {
        const { data, error } = await supabaseAdmin
            .from("ExperimentVariant")
            .insert({
            experimentId,
            name: input.name,
            description: input.description,
            configuration: input.configuration,
            participantCount: 0,
            createdAt: new Date().toISOString()
        })
            .select()
            .single();
        if (error)
            throw new Error(`Failed to add variant: ${error.message}`);
        return data;
    }
    async listVariants(userId, experimentId) {
        // First verify ownership
        const exp = await this.getExperiment(userId, experimentId);
        if (!exp)
            throw new Error("Experiment not found");
        const { data, error } = await supabaseAdmin
            .from("ExperimentVariant")
            .select("*")
            .eq("experimentId", experimentId);
        if (error)
            throw new Error(`Failed to list variants: ${error.message}`);
        return data || [];
    }
    async startExperiment(userId, experimentId) {
        const { data, error } = await supabaseAdmin
            .from("Experiment")
            .update({
            status: "RUNNING",
            startedAt: new Date().toISOString()
        })
            .eq("userId", userId)
            .eq("id", experimentId)
            .select()
            .single();
        if (error)
            throw new Error(`Failed to start experiment: ${error.message}`);
        return data;
    }
    async stopExperiment(userId, experimentId) {
        const { data, error } = await supabaseAdmin
            .from("Experiment")
            .update({
            status: "COMPLETED",
            endedAt: new Date().toISOString()
        })
            .eq("userId", userId)
            .eq("id", experimentId)
            .select()
            .single();
        if (error)
            throw new Error(`Failed to stop experiment: ${error.message}`);
        return data;
    }
    async recordResult(experimentId, variantId, input) {
        const { data, error } = await supabaseAdmin
            .from("ExperimentResult")
            .insert({
            experimentId,
            variantId,
            metric: input.metric,
            value: input.value,
            resultsData: input.resultsData,
            recordedAt: new Date().toISOString()
        })
            .select()
            .single();
        if (error)
            throw new Error(`Failed to record result: ${error.message}`);
        return data;
    }
    async getResults(userId, experimentId) {
        // Verify ownership
        const exp = await this.getExperiment(userId, experimentId);
        if (!exp)
            throw new Error("Experiment not found");
        // Get all variants
        const variants = await this.listVariants(userId, experimentId);
        // Get results for each variant
        const results = [];
        for (const variant of variants) {
            const { data: variantResults } = await supabaseAdmin
                .from("ExperimentResult")
                .select("*")
                .eq("variantId", variant.id);
            if (variantResults && variantResults.length > 0) {
                const avgMetric = variantResults.reduce((sum, r) => sum + (r.value || 0), 0) / variantResults.length;
                results.push({
                    variant: variant.name,
                    metric: exp.targetMetric,
                    avgValue: Math.round(avgMetric * 100) / 100,
                    sampleSize: variantResults.length,
                    topResult: variantResults[0]
                });
            }
        }
        return {
            experimentName: exp.name,
            status: exp.status,
            hypothesis: exp.hypothesis,
            results,
            winner: results.length > 0 ? results.reduce((max, r) => r.avgValue > max.avgValue ? r : max) : null
        };
    }
}
