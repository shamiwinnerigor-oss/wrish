"use client";

import { ReactNode } from "react";
import Sidebar from "./Sidebar";

interface PageLayoutProps {
  children: ReactNode;
  contentClassName?: string;
}

export default function PageLayout({
  children,
  contentClassName = "w-full md:ml-24 p-6",
}: PageLayoutProps) {
  return (
    <main className="flex min-h-screen bg-black text-white">
      <Sidebar />
      <section className={contentClassName}>{children}</section>
    </main>
  );
}
