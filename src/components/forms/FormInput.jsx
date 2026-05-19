export function FormInput({ label, error, ...props }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-text-secondary">{label}</span>
      <input
        className="rounded-lg border border-border-gray bg-white px-3 py-2 outline-none ring-gold focus:ring"
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? <span className="text-xs text-error">{error}</span> : null}
    </label>
  )
}
