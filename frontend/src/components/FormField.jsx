// A labelled input, reused by the Login and Register forms.
// `...inputProps` passes everything else (type, value, onChange, required…) to the <input>.
export default function FormField({ label, ...inputProps }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      <input
        {...inputProps}
        className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none"
      />
    </label>
  )
}
