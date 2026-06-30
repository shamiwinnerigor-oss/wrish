"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Sidebar from "../src/components/Sidebar";
import { Send } from "lucide-react";

export default function FeedPage() {

  const [posts, setPosts] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();

    // REALTIME POSTS
    const channel = supabase
      .channel("posts-feed")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "posts",
        },
        (payload) => {
          setPosts((prev) => [payload.new, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // LOAD POSTS
  async function fetchPosts() {
    const { data, error: fetchError } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("Failed to load posts:", fetchError.message);
      setError("Failed to load posts. Please refresh the page.");
      return;
    }

    if (data) {
      setPosts(data);
    }
  }

  // CREATE POST
  async function createPost() {

    if (!content.trim()) return;

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError) {
      console.error("Failed to get user:", userError.message);
      setError("Authentication error. Please log in again.");
      return;
    }

    const { error: insertError } = await supabase
      .from("posts")
      .insert({
        content,
        business_name: "BizLink Business",
        user_id: userData?.user?.id,
      });

    if (insertError) {
      console.error("Failed to create post:", insertError.message);
      setError("Failed to create post. Please try again.");
      return;
    }

    setContent("");
  }

  return (
    <main className="flex min-h-screen bg-black text-white">

      {/* Sidebar */}
      <Sidebar />

      {/* FEED */}
      <div className="mx-auto w-full max-w-3xl p-6">

        {/* CREATE POST */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
            {error}
          </div>
        )}

        <div className="mb-8 rounded-3xl border border-yellow-500/10 bg-zinc-950 p-6">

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

        </div>

        {/* POSTS */}
        <div className="space-y-6">

          {posts.map((post) => (

            <div
              key={post.id}
              className="rounded-3xl border border-yellow-500/10 bg-zinc-950 p-6"
            >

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

            </div>

          ))}

        </div>

      </div>
    </main>
  );
}