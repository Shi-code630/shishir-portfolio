type AdminFieldProps = {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  readOnly?: boolean;
};

export function AdminField({
  label,
  name,
  defaultValue,
  type = "text",
  textarea = false,
  required = true,
  readOnly = false,
}: AdminFieldProps) {
  const inputProps = {
    id: name,
    name,
    defaultValue,
    required,
    readOnly,
    className:
      "rounded-lg border border-zinc-300 px-4 py-3 text-zinc-950 outline-none focus:border-zinc-950",
  };

  return (
    <label className="flex flex-col gap-2 text-sm font-medium" htmlFor={name}>
      {label}
      {textarea ? (
        <textarea {...inputProps} rows={4} />
      ) : (
        <input {...inputProps} type={type} />
      )}
    </label>
  );
}
