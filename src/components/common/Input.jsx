export function Input({ label, error, icon: Icon, helpText, className = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
            <Icon size={15} />
          </div>
        )}
        <input
          className={`input-field ${Icon ? 'pl-10' : ''} ${error ? 'border-[#FF2D55] focus:border-[#FF2D55] focus:shadow-[0_0_0_3px_rgba(255,45,85,0.1)]' : ''}`}
          {...props}
        />
      </div>
      {error   && <p className="text-xs text-[#FF2D55]">{error}</p>}
      {helpText && <p className="text-xs text-gray-500">{helpText}</p>}
    </div>
  );
}

export function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-xs font-semibold tracking-wide text-gray-400 uppercase">{label}</label>}
      <select className="input-field appearance-none" {...props}>
        {children}
      </select>
      {error && <p className="text-xs text-[#FF2D55]">{error}</p>}
    </div>
  );
}

export default Input;
