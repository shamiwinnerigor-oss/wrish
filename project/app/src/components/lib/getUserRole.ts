import { supabase } from "@/lib/supabase";
import { getCurrentUserId } from "@/lib/getCurrentUserId";

export async function getUserRole() {

  const userId = await getCurrentUserId();

  if (!userId) return null;

  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  return data?.role || "normal_user";
}
