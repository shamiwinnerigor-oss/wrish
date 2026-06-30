"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getCurrentUserId } from "@/lib/getCurrentUserId";
import { useAuthGuard } from "@/lib/hooks/useAuthGuard";
import { useRealtimeSubscription } from "@/lib/hooks/useRealtimeSubscription";
import { generateAIResponse } from "../ai/memoryAI";
import PageLayout from "../src/components/PageLayout";
import { Bot, Send, User } from "lucide-react";

export default function ChatPage() {

  const { loading } = useAuthGuard();

  const [messages, setMessages] = useState<Record<string, unknown>[]>([]);
  const [input, setInput] = useState("");

  async function fetchMessages() {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true });

    if (!error && data) {
      setMessages(data);
    }
  }

  useEffect(() => {
    if (!loading) {
      fetchMessages();
    }
  }, [loading]);

  const handleRealtimePayload = useCallback(
    (payload: { new: Record<string, unknown> }) => {
      setMessages((prev) => {
        const exists = prev.find(
          (msg) => msg.id === payload.new.id
        );

        if (exists) return prev;

        return [...prev, payload.new];
      });
    },
    []
  );

  useRealtimeSubscription({
    channelName: "realtime-messages",
    table: "messages",
    onPayload: handleRealtimePayload,
  });

  async function sendMessage() {
    if (!input.trim()) return;

    const userId = await getCurrentUserId();
    const userMessage = input;

    setInput("");

    await supabase.from("messages").insert({
      text: userMessage,
      sender: "user",
      user_id: userId,
    });

    setTimeout(async () => {
      const aiReply = await generateAIResponse(userMessage);

      await supabase.from("messages").insert({
        text: aiReply,
        sender: "ai",
        user_id: userId,
      });
    }, 800);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-yellow-500">
        Loading chat...
      </div>
    );
  }

  return (
    <PageLayout contentClassName="flex w-full md:ml-24">

      {/* LEFT CHAT LIST */}
      <aside className="hidden w-80 border-r border-yellow-500/10 bg-zinc-950 md:block">

        <div className="p-6">
          <h2 className="text-2xl font-bold text-yellow-500">
            Chats
          </h2>
        </div>

        <div className="space-y-2 px-4">

          <div className="rounded-2xl bg-yellow-500/10 p-4">
            <h3 className="font-semibold">
              Kigali Fashion Hub
            </h3>

            <p className="text-sm text-gray-400">
              AI assistant active
            </p>
          </div>

        </div>
      </aside>

      {/* CHAT SECTION */}
      <section className="flex flex-1 flex-col">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-yellow-500/10 p-5">

          <div>
            <h2 className="text-xl font-bold">
              BizLink AI Chat
            </h2>

            <p className="text-sm text-yellow-500">
              Real-time AI business assistant
            </p>
          </div>

          <div className="rounded-full border border-yellow-500/20 px-4 py-2 text-sm text-yellow-500">
            Live
          </div>

        </div>

        {/* MESSAGES */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.sender === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >

              <div
                className={`max-w-md rounded-3xl px-5 py-4 ${
                  msg.sender === "user"
                    ? "bg-yellow-500 text-black"
                    : "border border-yellow-500/10 bg-zinc-900"
                }`}
              >

                {/* LABEL */}
                <div className="mb-2 flex items-center gap-2 text-sm">

                  {msg.sender === "user" ? (
                    <>
                      <User size={16} />
                      <span>You</span>
                    </>
                  ) : (
                    <>
                      <Bot size={16} />
                      <span>AI Assistant</span>
                    </>
                  )}

                </div>

                <p>{msg.text}</p>

              </div>

            </div>
          ))}

        </div>

        {/* INPUT */}
        <div className="border-t border-yellow-500/10 p-4">

          <div className="flex items-center gap-4 rounded-2xl border border-yellow-500/10 bg-zinc-900 p-3">

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
              placeholder="Type your message..."
              className="flex-1 bg-transparent outline-none"
            />

            <button
              onClick={sendMessage}
              className="rounded-xl bg-yellow-500 p-3 text-black transition hover:scale-105"
            >
              <Send size={18} />
            </button>

          </div>

        </div>

      </section>
    </PageLayout>
  );
}
