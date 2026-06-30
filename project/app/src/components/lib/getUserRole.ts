import { supabase } from "@/lib/supabase";

export async function getUserRole() {

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) {
    console.error("Failed to get user:", userError.message);
    return null;
  }

  const userId = userData?.user?.id;

  if (!userId) return null;

  const { data, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  if (profileError) {
    console.error(
      "Failed to get user role:",
      profileError.message
    );
    return null;
  }

  return data?.role || "normal_user";
}