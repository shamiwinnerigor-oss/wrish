"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export function useAuthGuard(redirectTo = "/login") {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.push(redirectTo);
        return;
      }

      setLoading(false);
    }

    checkSession();
  }, [router, redirectTo]);

  return { loading };
}
