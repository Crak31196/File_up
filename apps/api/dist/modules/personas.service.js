import { supabaseAdmin } from "@replyforgeai/supabase-client";
export class PersonasService {
    async listPersonas(userId) {
        const { data, error } = await supabaseAdmin
            .from("Persona")
            .select("*")
            .eq("userId", userId)
            .order("createdAt", { ascending: false });
        if (error) {
            console.error("Error listing personas:", error);
            return [];
        }
        return data || [];
    }
    async createPersona(userId, input) {
        // If this is set as default, unset other defaults
        if (input.isDefault) {
            await supabaseAdmin
                .from("Persona")
                .update({ isDefault: false })
                .eq("userId", userId)
                .eq("isDefault", true);
        }
        const { data, error } = await supabaseAdmin
            .from("Persona")
            .insert({
            userId,
            name: input.name,
            tone: input.tone || "professional",
            audience: input.audience || "general",
            style: input.style,
            bannedPhrases: input.bannedPhrases || [],
            maxLength: input.maxLength || 280,
            isDefault: input.isDefault || false
        })
            .select()
            .single();
        if (error) {
            throw new Error(`Failed to create persona: ${error.message}`);
        }
        return data;
    }
    async getPersona(userId, personaId) {
        const { data, error } = await supabaseAdmin
            .from("Persona")
            .select("*")
            .eq("id", personaId)
            .eq("userId", userId)
            .single();
        if (error) {
            return null;
        }
        return data;
    }
    async updatePersona(userId, personaId, input) {
        // If setting as default, unset others
        if (input.isDefault) {
            await supabaseAdmin
                .from("Persona")
                .update({ isDefault: false })
                .eq("userId", userId)
                .eq("isDefault", true)
                .neq("id", personaId);
        }
        const { data, error } = await supabaseAdmin
            .from("Persona")
            .update(input)
            .eq("id", personaId)
            .eq("userId", userId)
            .select()
            .single();
        if (error) {
            throw new Error(`Failed to update persona: ${error.message}`);
        }
        return data;
    }
    async deletePersona(userId, personaId) {
        const { error } = await supabaseAdmin
            .from("Persona")
            .delete()
            .eq("id", personaId)
            .eq("userId", userId);
        if (error) {
            throw new Error(`Failed to delete persona: ${error.message}`);
        }
    }
    async getDefaultPersona(userId) {
        const { data } = await supabaseAdmin
            .from("Persona")
            .select("*")
            .eq("userId", userId)
            .eq("isDefault", true)
            .single();
        return data || null;
    }
}
