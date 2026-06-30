"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import MemoryField from "../src/components/MemoryField";

const MEMORY_KEYS = ["greeting", "pricing", "delivery", "support", "jobs"] as const;

type MemoryKey = (typeof MEMORY_KEYS)[number];

const FIELD_CONFIG: Record<MemoryKey, { label: string; buttonLabel: string }> = {
  greeting: { label: "Greeting Message", buttonLabel: "Save Greeting" },
  pricing: { label: "Pricing Info", buttonLabel: "Save Pricing" },
  delivery: { label: "Delivery Info", buttonLabel: "Save Delivery" },
  support: { label: "Support Info", buttonLabel: "Save Support" },
  jobs: { label: "Jobs Info", buttonLabel: "Save Jobs" },
};

export default function AIDashboard() {

  const [fields, setFields] = useState<Record<MemoryKey, string>>({
    greeting: "",
    pricing: "",
    delivery: "",
    support: "",
    jobs: "",
  });

  async function loadMemory() {
    const { data } = await supabase
      .from("business_memory")
      .select("*");

    if (data) {
      const updates: Partial<Record<MemoryKey, string>> = {};

      data.forEach((item) => {
        if (MEMORY_KEYS.includes(item.key as MemoryKey)) {
          updates[item.key as MemoryKey] = item.value;
        }
      });

      setFields((prev) => ({ ...prev, ...updates }));
    }
  }

  useEffect(() => {
    loadMemory();
  }, []);

  async function saveMemory(key: string, value: string) {

    const { data: existing } = await supabase
      .from("business_memory")
      .select("*")
      .eq("key", key)
      .single();

    if (existing) {
      await supabase
        .from("business_memory")
        .update({ value })
        .eq("key", key);
    } else {
      await supabase
        .from("business_memory")
        .insert({
          key,
          value,
          business_id: "default-business",
        });
    }

    alert(`${key} updated successfully`);
  }

  function updateField(key: MemoryKey, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <main className="min-h-screen bg-black p-8 text-white">

      <div className="mx-auto max-w-3xl">

        <h1 className="mb-8 text-4xl font-bold text-yellow-500">
          AI Business Dashboard
        </h1>

        <div className="space-y-6">
          {MEMORY_KEYS.map((key) => (
            <MemoryField
              key={key}
              label={FIELD_CONFIG[key].label}
              value={fields[key]}
              onChange={(value) => updateField(key, value)}
              onSave={() => saveMemory(key, fields[key])}
              buttonLabel={FIELD_CONFIG[key].buttonLabel}
            />
          ))}
        </div>

      </div>
    </main>
  );
}
