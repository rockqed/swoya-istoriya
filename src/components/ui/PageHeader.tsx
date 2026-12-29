import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** Компактный вариант для рабочих страниц (калькулятор): меньше отступы и заголовок. */
  compact?: boolean;
}

/** Верхний блок внутренних страниц: фоновая сетка, «кикер», заголовок h1 и описание. */
export function PageHeader({ eyebrow, title, description, children, className, compact = false }: PageHeaderProps) {
  return (
    <section className={cn("relative overflow-hidden border-b border-line/60", className)}>
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="bg-grid mask-fade absolute inset-0 opacity-60" />
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-[100px] dark:bg-primary/30" />
        <div className="absolute -right-16 top-0 h-64 w-64 rounded-full bg-accent/25 blur-[100px] dark:bg-accent/15" />
      </div>
      <div className={cn("container", compact ? "py-6 sm:py-8" : "py-10 sm:py-14 lg:py-16")}>
        <Reveal className={compact ? "max-w-4xl" : "max-w-3xl"}>
          {eyebrow ? (
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-600 dark:bg-accent" aria-hidden="true" />
              {eyebrow}
            </span>
          ) : null}
          <h1
            className={cn(
              "font-display font-bold leading-[1.08] tracking-tight text-fg",
              compact
                ? "mt-3 text-[1.7rem] sm:text-4xl lg:text-[2.6rem]"
                : "mt-4 text-[2rem] sm:text-5xl lg:text-[3.4rem]",
            )}
          >
            {title}
          </h1>
          {description ? (
            <p
              className={cn(
                "text-muted",
                compact
                  ? "mt-3 max-w-2xl text-sm leading-relaxed sm:text-base"
                  : "mt-4 max-w-2xl text-base leading-relaxed sm:text-lg",
              )}
            >
              {description}
            </p>
          ) : null}
          {children ? <div className="mt-6">{children}</div> : null}
        </Reveal>
      </div>
    </section>
  );
}
