import type { ChangeEvent, FocusEvent, HTMLInputTypeAttribute } from "react";

type InputFieldProps = {
  id: string;
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  helpText: string;
  placeholder?: string;
  type?: HTMLInputTypeAttribute;
  min?: number;
  step?: number;
  optional?: boolean;
  prefix?: string;
  suffix?: string;
  error?: string;
};

export default function InputField({
  id,
  label,
  value,
  onChange,
  helpText,
  placeholder,
  type = "text",
  min,
  step,
  optional = false,
  prefix,
  suffix,
  error,
}: InputFieldProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = type === "number" ? normalizeNumericInput(event.target.value) : event.target.value;

    if (nextValue !== event.target.value) {
      event.target.value = nextValue;
    }

    onChange(nextValue);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    if (type !== "number" || event.target.value === "") {
      return;
    }

    const numericValue = Number(event.target.value);
    if (!Number.isFinite(numericValue)) {
      return;
    }

    const nextValue = String(numericValue);
    if (nextValue !== event.target.value) {
      event.target.value = nextValue;
      onChange(nextValue);
    }
  };
  const describedBy = [helpText ? `${id}-help` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="block">
      <label htmlFor={id} className="flex items-center justify-between gap-3 text-sm font-semibold text-ink">
        {label}
        {optional ? (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
            Opcional
          </span>
        ) : null}
      </label>
      <div className="relative mt-2">
        {prefix ? (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
            {prefix}
          </span>
        ) : null}
        <input
          id={id}
          type={type}
          min={min}
          step={step}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`w-full rounded-lg border bg-white px-3.5 py-3.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-mint focus:ring-4 focus:ring-teal-100 ${
            prefix ? "pl-9" : ""
          } ${suffix ? "pr-12" : ""} ${error ? "border-red-400" : "border-slate-300"}`}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
            {suffix}
          </span>
        ) : null}
      </div>
      <span id={`${id}-help`} className="mt-2 block text-xs leading-5 text-slate-500">
        {helpText}
      </span>
      {error ? (
        <span id={`${id}-error`} className="mt-1 block text-sm font-medium text-red-700">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function normalizeNumericInput(value: string): string {
  if (value === "" || value === "-") {
    return value;
  }

  const sign = value.startsWith("-") ? "-" : "";
  const unsignedValue = sign ? value.slice(1) : value;

  if (unsignedValue.startsWith(".")) {
    return `${sign}0${unsignedValue}`;
  }

  const [integerPart, ...decimalParts] = unsignedValue.split(".");
  const decimalPart = decimalParts.length > 0 ? `.${decimalParts.join("")}` : "";
  const normalizedInteger = integerPart.replace(/^0+(?=\d)/, "") || "0";

  return `${sign}${normalizedInteger}${decimalPart}`;
}
