"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth";
import AuthLayout from "../src/components/AuthLayout";
import AuthInput from "../src/components/AuthInput";
import AuthButton from "../src/components/AuthButton";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      alert("Fill all fields");
      return;
    }

    setLoading(true);

    const { error } = await signIn(email, password);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    router.push("/chat");
  }

  return (
    <AuthLayout
      brandingText="Welcome Back To The Future"
      brandingSubtext="Of Business Communication"
      brandingGradient="bg-gradient-to-b from-blue-400/70 via-blue-700/40 to-black"
    >
      {/* RIGHT SIDE */}
      <div className="relative w-full lg:w-[500px] h-[500px] rounded-[30px] overflow-hidden shadow-2xl">
        {/* BACKGROUND IMAGE */}
        <img
          src="https://images.unsplash.com/photo-1498050108023-c5249f4df085"
          alt="background"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* DARK OVERLAY */}
        <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />

        {/* LOGIN FORM */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-10">
          <h2
            className="text-5xl text-white mb-10"
            style={{ fontFamily: "cursive" }}
          >
            Login
          </h2>

          <AuthInput
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            className="w-full mb-6"
          />

          <AuthInput
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
          />

          <p className="text-white text-xs mb-6 uppercase">
            Don&apos;t Have Account
          </p>

          {/* BUTTONS */}
          <div className="flex items-center gap-4">
            <AuthButton onClick={handleLogin} disabled={loading}>
              {loading ? "Loading..." : "LOGIN"}
            </AuthButton>

            <span className="text-white font-bold">OR</span>

            <AuthButton onClick={() => router.push("/register")}>
              SIGN UP
            </AuthButton>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
