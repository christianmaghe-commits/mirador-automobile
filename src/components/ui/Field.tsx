import type { InputHTMLAttributes } from "react";

const inputClass =
  "mt-1 block w-full rounded-lg border border-steel-300 bg-white px-3 py-2.5 text-sm text-graphite-900 placeholder:text-steel-500";

export function Field({ label, id, ...props }: { label: string; id: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-graphite-800">
        {label}
      </label>
      <input id={id} name={id} className={inputClass} {...props} />
    </div>
  );
}

export function SelectField({
  label,
  id,
  children,
  ...props
}: { label: string; id: string; children: React.ReactNode } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-graphite-800">
        {label}
      </label>
      <select id={id} name={id} className={inputClass} {...props}>
        {children}
      </select>
    </div>
  );
}
