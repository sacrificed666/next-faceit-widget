"use client";

export default function TabSelect<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex gap-px rounded-xl bg-white/[0.03] p-px mt-1">
      {options.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`!m-0 flex-1 !rounded-[10px] !text-[11px] !py-1 !px-1 !border-0 text-center transition-all !w-auto ${
            value === opt.value
              ? "!bg-white/[0.08] !text-text font-medium shadow-sm"
              : "!bg-transparent !text-text-dim hover:!text-text-muted"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
