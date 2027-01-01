import Link from "next/link";
import { cn, withBase } from "@/lib/utils";

interface LogoProps {
  className?: string;
  onClick?: () => void;
  compact?: boolean;
}

export function Logo({ className, onClick, compact = false }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={compact ? "Своя история — на главную" : undefined}
      className={cn("group flex shrink-0 items-center gap-2.5 sm:gap-3", className)}
    >
      <img
        src={withBase("/logo.svg")}
        alt=""
        width={48}
        height={48}
        className="h-10 w-10 shrink-0 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 sm:h-11 sm:w-11"
      />
      {compact ? null : (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[17px] font-bold tracking-tight text-fg sm:text-lg">
            Своя история
          </span>
          {/* На очень узких экранах (<360px) подпись скрыта, иначе шапка не помещается в 320px */}
          <span className="mt-1 hidden text-[9.5px] font-semibold uppercase tracking-[0.18em] text-muted min-[360px]:block sm:text-[10px]">
            машинная вышивка · Чита
          </span>
        </span>
      )}
    </Link>
  );
}
