import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  default: "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
  outline: "border border-border bg-card shadow-sm hover:bg-muted",
  ghost: "hover:bg-muted",
  destructive: "text-destructive hover:bg-destructive/10",
};

const sizes = {
  default: "h-9 px-4",
  sm: "h-8 px-3 text-xs",
  lg: "h-12 px-4",
  icon: "size-8",
};

export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function buttonClass({ variant = "default", size = "default" }: Pick<ButtonProps, "variant" | "size"> = {}) {
  return cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
  );
}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonClass({ variant, size }), className)} {...props} />;
}
