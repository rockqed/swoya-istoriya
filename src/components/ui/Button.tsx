import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "soft";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-55 active:scale-[0.98]";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-[#141414] shadow-lime hover:scale-[1.02] hover:bg-accent-400 hover:shadow-[0_18px_50px_-16px_rgba(181,231,77,0.7)]",
  secondary:
    "bg-primary text-white shadow-glow-sm hover:scale-[1.02] hover:bg-primary-500 hover:shadow-glow",
  outline:
    "border border-line bg-transparent text-fg hover:border-primary/50 hover:bg-primary/[0.06] dark:hover:border-accent/50 dark:hover:bg-accent/[0.06]",
  ghost: "text-fg hover:bg-surface",
  danger:
    "bg-red-500/10 text-red-600 hover:bg-red-500/15 dark:text-red-400",
  soft:
    "bg-primary/10 text-primary hover:bg-primary/15 dark:bg-accent/10 dark:text-accent dark:hover:bg-accent/15",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-11 px-4 text-sm",
  md: "h-12 px-5 text-sm sm:text-[15px]",
  lg: "h-14 px-7 text-base",
  icon: "h-11 w-11",
};

export function buttonVariants(options?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}): string {
  const { variant = "primary", size = "md", className } = options || {};
  return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant = "primary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonVariants({ variant, size, className })} {...props} />;
}
