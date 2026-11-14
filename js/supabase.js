const SUPABASE_URL = "https://aryyztbvyrqggcsltrpi.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_tTNffyPIfE9ERpEacxwf-w_eyAgDHP5";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

console.log("Supabase connected:", window.supabaseClient);