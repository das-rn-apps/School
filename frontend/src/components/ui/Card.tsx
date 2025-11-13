import type { PropsWithChildren } from "react";
import clsx from "clsx";

type Variant = "default" | "subtle" | "outline";

interface CardProps extends PropsWithChildren {
  className?: string;
  variant?: Variant;
  hoverable?: boolean;
}

export default function Card({
  children,
  className = "",
  variant = "default",
  hoverable = false,
}: CardProps) {
  const base =
    "rounded-xl p-6 transition-all duration-300 ease-in-out shadow-sm border";

  const variants: Record<Variant, string> = {
    default:
      "bg-white border-gray-200 shadow-md dark:bg-gray-900 dark:border-gray-700",
    subtle:
      "bg-gray-50 border-gray-100 dark:bg-gray-800/60 dark:border-gray-700/60",
    outline:
      "bg-transparent border-gray-300 dark:border-gray-700 dark:text-gray-100",
  };

  return (
    <div
      className={clsx(
        base,
        variants[variant],
        hoverable &&
        "hover:shadow-lg hover:-translate-y-0.5 hover:border-blue-400/60",
        className
      )}
    >
      {children}
    </div>
  );
}
