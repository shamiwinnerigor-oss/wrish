interface AuthInputProps {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function AuthInput({
  label,
  type = "text",
  value,
  onChange,
  className = "w-full mb-4",
}: AuthInputProps) {
  return (
    <div className={className}>
      <label className="block text-white text-sm mb-2 uppercase">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-12 rounded-xl bg-white/40 border border-white/20 px-4 text-white placeholder-white/70 outline-none backdrop-blur-md"
      />
    </div>
  );
}
