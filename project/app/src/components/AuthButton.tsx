import { ReactNode } from "react";

interface AuthButtonProps {
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}

export default function AuthButton({
  onClick,
  disabled = false,
  children,
}: AuthButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="px-8 py-2 rounded-xl bg-gradient-to-b from-sky-300 to-blue-700 text-white font-semibold shadow-lg hover:scale-105 transition-all duration-300"
    >
      {children}
    </button>
  );
}
