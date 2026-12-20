type Props<T extends string> = {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
};

export function Tabs<T extends string>({ value, options, onChange }: Props<T>) {
  return (
    <div className="inline-flex rounded-lg bg-brand-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            o.value === value ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-brand-700'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
