import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export default function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-3xl border border-yellow-500/10 bg-zinc-950 p-6 ${className}`}
    >
      {children}
    </div>
  );
}
