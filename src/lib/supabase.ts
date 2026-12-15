import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && key);
export const supabase = isSupabaseConfigured
  ? createClient(url!, key!, {
      auth: {
        storage: {
          getItem: (storageKey) => {
            const store = localStorage.getItem("signvoice-remember") === "false" ? sessionStorage : localStorage;
            return store.getItem(storageKey);
          },
          setItem: (storageKey, value) => {
            const remember = localStorage.getItem("signvoice-remember") !== "false";
            const target = remember ? localStorage : sessionStorage;
            const other = remember ? sessionStorage : localStorage;
            other.removeItem(storageKey);
            target.setItem(storageKey, value);
          },
          removeItem: (storageKey) => {
            localStorage.removeItem(storageKey);
            sessionStorage.removeItem(storageKey);
          },
        },
      },
    })
  : null;

export function configurationMessage() {
  return "Connect Supabase by setting VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.";
}
