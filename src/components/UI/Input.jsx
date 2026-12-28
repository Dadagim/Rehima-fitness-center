function Input({ className = '', error, label = '', type = 'text', placeholder = '', ...props }) {
  const inputId = props.id || label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex min-w-0 flex-col gap-2">
        {label && <label htmlFor={inputId} className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>}
        <input
            id={inputId}
            type={type}
            placeholder={placeholder}
            className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''} ${className}`}
            aria-invalid={Boolean(error)}
            {...props}
        />
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}

export default Input
