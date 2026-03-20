import { isSupabaseConfigured, supabase } from "./supabaseClient";

export const APP_STATE_DOCUMENT_ID = "smartschool-state";
export const SITE_CONTENT_DOCUMENT_ID = "smartschool-site-content";

export async function fetchRemoteDocument(id) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: null };
  }

  const { data, error } = await supabase
    .from("app_documents")
    .select("payload")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return { data: null, error };
  }

  return { data: data?.payload ?? null, error: null };
}

export async function saveRemoteDocument(id, payload) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: null };
  }

  const { error } = await supabase
    .from("app_documents")
    .upsert({
      id,
      payload,
      updated_at: new Date().toISOString()
    });

  return { error };
}
