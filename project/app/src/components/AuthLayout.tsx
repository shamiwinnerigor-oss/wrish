import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  brandingText: string;
  brandingSubtext: string;
  brandingGradient?: string;
}

export default function AuthLayout({
  children,
  brandingText,
  brandingSubtext,
  brandingGradient = "bg-gradient-to-b from-blue-400/70 via-blue-700/40 to-black",
}: AuthLayoutProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black flex items-center justify-center px-4 py-8">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-44 bg-gradient-to-b from-sky-200 to-transparent" />
      <div className="absolute top-0 right-0 w-56 h-56 rounded-full bg-blue-500 blur-3xl opacity-40" />
      <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full bg-blue-500 blur-3xl opacity-40" />

      <div className="relative z-10 w-full max-w-6xl flex flex-col lg:flex-row gap-8 items-center justify-center">
        {/* Branding panel */}
        <div
          className={`w-full lg:w-[420px] min-h-[500px] rounded-[50px] border border-white/20 ${brandingGradient} backdrop-blur-md p-8 lg:p-10 flex flex-col justify-center shadow-2xl`}
        >
          <h1
            className="text-5xl lg:text-7xl text-white mb-8 break-words leading-none"
            style={{ fontFamily: "cursive" }}
          >
            WRISH
          </h1>

          <p className="text-white text-lg lg:text-2xl font-mono leading-relaxed uppercase max-w-[300px]">
            {brandingText}
            <br />
            {brandingSubtext}
          </p>
        </div>

        {/* Form panel */}
        {children}
      </div>
    </main>
  );
}
