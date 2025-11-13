import type { PropsWithChildren } from "react";
import clsx from "clsx";

type Variant = "success" | "warning" | "info" | "neutral" | "outline";

const variants: Record<Variant, string> = {
  success: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  warning: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  neutral: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200",
  outline:
    "border border-gray-400 text-gray-700 dark:border-gray-600 dark:text-gray-200 bg-transparent",
};

export default function Badge({
  children,
  variant = "neutral",
  className = "",
}: PropsWithChildren<{ variant?: Variant; className?: string }>) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors duration-200",
        "hover:opacity-90",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
