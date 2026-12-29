import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { SOCIAL_ORDER, SocialIcon, type SocialId } from "./SocialIcons";

interface SocialLinksProps {
  className?: string;
  ids?: SocialId[];
  size?: "sm" | "md";
  variant?: "icon" | "pill";
}

const linkBase =
  "grid place-items-center rounded-full border border-line bg-surface/60 text-fg transition hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:border-accent/50 dark:hover:text-accent dark:focus-visible:ring-accent";

export function SocialLinks({
  className,
  ids = SOCIAL_ORDER,
  size = "md",
  variant = "icon",
}: SocialLinksProps) {
  const items = ids.map((id) => ({ id, ...siteConfig.socials[id] }));

  if (variant === "pill") {
    return (
      <div className={cn("flex flex-wrap gap-2.5", className)}>
        {items.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            title={"hint" in item ? `${item.label}: ${item.hint}` : `${item.label} — ${item.handle}`}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-line bg-surface/70 px-4 text-sm font-medium text-fg transition hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:border-accent/50 dark:hover:text-accent dark:focus-visible:ring-accent"
          >
            <SocialIcon id={item.id} className="h-[18px] w-[18px] shrink-0" />
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {items.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          title={"hint" in item ? `${item.label}: ${item.hint}` : `${item.label} — ${item.handle}`}
          className={cn(linkBase, size === "sm" ? "h-10 w-10" : "h-11 w-11")}
        >
          <SocialIcon id={item.id} className={size === "sm" ? "h-[17px] w-[17px]" : "h-[18px] w-[18px]"} />
        </a>
      ))}
    </div>
  );
}
