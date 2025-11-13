import type { InputHTMLAttributes } from "react";
import clsx from "clsx";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  className?: string;
}

export default function Input({
  label,
  error,
  className = "",
  ...props
}: InputProps) {
  const base =
    "w-full rounded-lg border px-3.5 py-2.5 text-sm transition-all duration-200 outline-none focus:ring-2 focus:ring-blue-500";

  const normalState =
    "border-gray-300 bg-white text-gray-800 placeholder:text-gray-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500";

  const errorState =
    "border-red-500 focus:ring-red-500 dark:border-red-400 dark:focus:ring-red-400";

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
          {label}
        </label>
      )}
      <input
        {...props}
        className={clsx(base, error ? errorState : normalState, className)}
      />
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400 mt-0.5">
          {error}
        </p>
      )}
    </div>
  );
}
