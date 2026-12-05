import type { ComponentProps } from "react";

export function Button({ className, ...props }: ComponentProps<"button">) {
  const base = "rounded-md bg-primary px-3 py-1 text-xs text-primary-foreground";
  return <button className={className ? `${base} ${className}` : base} {...props} />;
}
