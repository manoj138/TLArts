const CUSTOM_VALUE = '__custom__';

/**
 * Dropdown selector with preset options and a final "Custom" option
 * that reveals a manual text input when selected.
 */
export default function PresetOrCustomSelect({
  label,
  value,
  isCustom,
  options,
  onSelectPreset,
  onSelectCustom,
  onCustomChange,
  customOptionLabel = 'Custom (Type Manually)',
  placeholder = 'Enter custom value...',
  labelClassName = "block font-['Space_Grotesk',monospace] text-xs uppercase tracking-wider text-slate-300 mb-1.5",
  selectClassName = 'w-full bg-[#141420] border border-white/10 focus:border-[#c5a059] rounded-xl p-3 text-sm text-white outline-none cursor-pointer',
  inputClassName = 'w-full bg-[#141420] border border-[#c5a059]/50 focus:border-[#c5a059] rounded-xl p-3 text-sm text-white placeholder-slate-500 outline-none transition-all'
}) {
  const handleSelectChange = (e) => {
    const selected = e.target.value;
    if (selected === CUSTOM_VALUE) {
      onSelectCustom();
    } else {
      onSelectPreset(selected);
    }
  };

  return (
    <div className="space-y-2">
      <label className={labelClassName}>{label}</label>
      <select
        value={isCustom ? CUSTOM_VALUE : value}
        onChange={handleSelectChange}
        className={selectClassName}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        <option value={CUSTOM_VALUE}>{customOptionLabel}</option>
      </select>

      {isCustom && (
        <input
          type="text"
          value={value}
          onChange={(e) => onCustomChange(e.target.value)}
          placeholder={placeholder}
          autoFocus
          className={inputClassName}
        />
      )}
    </div>
  );
}
