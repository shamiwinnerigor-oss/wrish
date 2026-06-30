interface MemoryFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  buttonLabel: string;
}

export default function MemoryField({
  label,
  value,
  onChange,
  onSave,
  buttonLabel,
}: MemoryFieldProps) {
  return (
    <div className="rounded-3xl border border-yellow-500/10 bg-zinc-950 p-6">
      <h2 className="mb-3 text-xl font-semibold">{label}</h2>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[100px] w-full rounded-2xl bg-black p-4 outline-none"
      />

      <button
        onClick={onSave}
        className="mt-4 rounded-2xl bg-yellow-500 px-6 py-3 text-black"
      >
        {buttonLabel}
      </button>
    </div>
  );
}
