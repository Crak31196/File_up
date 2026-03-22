import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_KEY;

if (!url || !anonKey) {
  throw new Error("Missing Supabase environment variables");
}

// Browser client (limited to RLS policies)
export const supabaseClient = createClient(url, anonKey);

// Server client (has elevated privileges)
export const supabaseAdmin = createClient(url, serviceKey || anonKey);

export type Database = any; // Will be auto-generated from Supabase
