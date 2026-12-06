import { createClient } from "@supabase/supabase-js";

// Project URL and publishable key are public by design (they are sent to every browser).
// Row-level security on the database is what protects the data.
export const SUPABASE_URL = "https://vnbsmweomnklebiyltmc.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_M4CjDZJgflfZBbF2v9YxTA_mfdOISY1";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
