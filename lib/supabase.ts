import { createClient as createSupabaseClient, SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

// ถ้ายังไม่ได้ใส่คีย์จริง ระบบจะทำงานในโหมด offline (Local Storage เท่านั้น)
export const hasSupabase = Boolean(
  url &&
  key &&
  !url.includes("your-project") &&
  !url.includes("placeholder")
);

// สร้าง Singleton Client เพื่อป้องกันการเกิด Lock Contention ระหว่างหลาย Instance หรือหลายแท็บ
let supabaseInstance: SupabaseClient | null = null;

export function createClient(): SupabaseClient {
  if (!supabaseInstance) {
    if (!hasSupabase) {
      supabaseInstance = createSupabaseClient("https://placeholder.supabase.co", "placeholder-key", {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
    } else {
      supabaseInstance = createSupabaseClient(url, key, {
        auth: {
          // ป้องกันข้อผิดพลาด "AbortError: Lock broken by another request with the 'steal' option"
          lock: async (_name, _acquireTimeout, fn) => {
            return await fn();
          },
          persistSession: true,
          autoRefreshToken: true,
        },
      });
    }
  }
  return supabaseInstance;
}