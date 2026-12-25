import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
    console.warn(
        "WARNING: SUPABASE_URL and SUPABASE_SECRET_KEY are not defined in .env. " +
            "Storage operations will fail until they are set."
    );
}

// Placeholder keeps the server booting (e.g. /health) before env is filled in;
// real storage calls fail until SUPABASE_URL/SUPABASE_SECRET_KEY are set.
export const supabase = createClient(
    supabaseUrl || "https://placeholder.supabase.co",
    supabaseSecretKey || "placeholder-secret-key"
);
