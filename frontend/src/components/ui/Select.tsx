import type { SelectHTMLAttributes } from "react";
import clsx from "clsx";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  className?: string;
}

export default function Select({
  label,
  error,
  className = "",
  ...props
}: SelectProps) {
  const base =
    "w-full rounded-lg border px-3.5 py-2.5 text-sm transition-all duration-200 outline-none appearance-none focus:ring-2 focus:ring-blue-500";

  const normalState =
    "border-gray-300 bg-white text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";

  const errorState =
    "border-red-500 focus:ring-red-500 dark:border-red-400 dark:focus:ring-red-400";

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          {...props}
          className={clsx(base, error ? errorState : normalState, className)}
        >
          {props.children}
        </select>

        {/* Custom dropdown arrow */}
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500 dark:text-gray-400">
          ▼
        </span>
      </div>

      {error && (
        <p className="text-xs text-red-500 dark:text-red-400 mt-0.5">
          {error}
        </p>
      )}
    </div>
  );
}
