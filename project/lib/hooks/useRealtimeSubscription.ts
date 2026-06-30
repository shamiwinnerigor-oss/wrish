"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import type { RealtimePostgresInsertPayload } from "@supabase/supabase-js";

interface UseRealtimeSubscriptionOptions {
  channelName: string;
  table: string;
  schema?: string;
  event?: "INSERT" | "UPDATE" | "DELETE" | "*";
  onPayload: (payload: RealtimePostgresInsertPayload<Record<string, unknown>>) => void;
}

export function useRealtimeSubscription({
  channelName,
  table,
  schema = "public",
  event = "INSERT",
  onPayload,
}: UseRealtimeSubscriptionOptions) {
  useEffect(() => {
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        { event, schema, table },
        onPayload
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [channelName, table, schema, event, onPayload]);
}
