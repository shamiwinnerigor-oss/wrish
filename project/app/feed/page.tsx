"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getCurrentUserId } from "@/lib/getCurrentUserId";
import { useRealtimeSubscription } from "@/lib/hooks/useRealtimeSubscription";
import PageLayout from "../src/components/PageLayout";
import Card from "../src/components/Card";
import { Send } from "lucide-react";

export default function FeedPage() {

  const [posts, setPosts] = useState<Record<string, unknown>[]>([]);
  const [content, setContent] = useState("");

  const handleRealtimePayload = useCallback(
    (payload: { new: Record<string, unknown> }) => {
      setPosts((prev) => [payload.new, ...prev]);
    },
    []
  );

  useRealtimeSubscription({
    channelName: "posts-feed",
    table: "posts",
    onPayload: handleRealtimePayload,
  });

  async function fetchPosts() {
    const { data } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      setPosts(data);
    }
  }

  useEffect(() => {
    fetchPosts();
  }, []);

  async function createPost() {

    if (!content.trim()) return;

    const userId = await getCurrentUserId();

    await supabase.from("posts").insert({
      content,
      business_name: "BizLink Business",
      user_id: userId,
    });

    setContent("");
  }

  return (
    <PageLayout contentClassName="mx-auto w-full max-w-3xl p-6">

      {/* CREATE POST */}
      <Card className="mb-8">
        <h2 className="mb-4 text-2xl font-bold text-yellow-500">
          Create Business Post
        </h2>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share business updates..."
          className="min-h-[120px] w-full rounded-2xl bg-black p-4 outline-none"
        />

        <button
          onClick={createPost}
          className="mt-4 flex items-center gap-2 rounded-2xl bg-yellow-500 px-6 py-3 text-black transition hover:scale-105"
        >
          <Send size={18} />
          Post
        </button>
      </Card>

      {/* POSTS */}
      <div className="space-y-6">

        {posts.map((post) => (

          <Card key={post.id}>
            <div className="mb-4 flex items-center justify-between">

              <div>
                <h3 className="font-bold text-yellow-500">
                  {post.business_name}
                </h3>

                <p className="text-sm text-gray-500">
                  Business Account
                </p>
              </div>

            </div>

            <p className="text-lg leading-relaxed">
              {post.content}
            </p>
          </Card>

        ))}

      </div>
    </PageLayout>
  );
}
