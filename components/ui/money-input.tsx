type MoneyInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export function MoneyInput({ label, value, onChange }: MoneyInputProps) {
  return (
    <div className="form-control w-full">
      <span className="label-text label py-0 pb-1">{label}</span>
      <label className="input-group w-full">
        <span className="bg-base-200 px-3 text-base-content/70">$</span>
        <input
          type="number"
          min={0}
          step="0.01"
          className="input input-bordered w-full min-w-0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}
