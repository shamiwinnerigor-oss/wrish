"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth";
import AuthLayout from "../src/components/AuthLayout";
import AuthInput from "../src/components/AuthInput";
import AuthButton from "../src/components/AuthButton";

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!username || !email || !password || !rePassword) {
      alert("Fill all fields");
      return;
    }

    if (password !== rePassword) {
      alert("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    const { error } = await signUp(
      email,
      password,
      username
    );

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Account created successfully");

    router.push("/");
  }

  return (
    <AuthLayout
      brandingText="Join Others In The Future"
      brandingSubtext="Of Business Communication"
      brandingGradient="bg-gradient-to-b from-slate-300/80 via-blue-500/60 to-sky-300/70"
    >
      {/* RIGHT SIDE */}
      <div className="relative w-full lg:w-[520px] min-h-[500px] rounded-[30px] overflow-hidden border-2 border-purple-500 shadow-2xl">

        {/* BACKGROUND IMAGE */}
        <img
          src="https://images.unsplash.com/photo-1498050108023-c5249f4df085"
          alt="background"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* OVERLAY */}
        <div className="absolute inset-0 bg-blue-900/40 backdrop-blur-[2px]" />

        {/* FORM */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-6 lg:px-12 py-10">

          <h2
            className="text-4xl lg:text-5xl text-white mb-8 text-center"
            style={{ fontFamily: "cursive" }}
          >
            Sign up
          </h2>

          <AuthInput
            label="Name / Username"
            value={username}
            onChange={setUsername}
          />

          <AuthInput
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
          />

          <AuthInput
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
          />

          <AuthInput
            label="Re-enter Your Password"
            type="password"
            value={rePassword}
            onChange={setRePassword}
            className="w-full mb-5"
          />

          <p className="text-white text-xs mb-6 uppercase text-center">
            Have Account
          </p>

          {/* BUTTONS */}
          <div className="flex flex-wrap items-center justify-center gap-4">

            <AuthButton onClick={handleRegister} disabled={loading}>
              {loading ? "Creating..." : "SIGN UP"}
            </AuthButton>

            <span className="text-white font-bold text-xl">
              OR
            </span>

            <AuthButton onClick={() => router.push("/")}>
              LOGIN
            </AuthButton>

          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
