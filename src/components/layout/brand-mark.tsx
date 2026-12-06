import { cn } from "@/lib/utils";

/**
 * Custom architectural emblem: a crescent moon cradling a small bindu star
 * inside a warm saffron seal. Scales cleanly for header, footer, and auth.
 */
export function BrandMark({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const box =
    size === "sm"
      ? "size-8 rounded-lg"
      : size === "lg"
        ? "size-10 rounded-xl"
        : "size-9 rounded-lg";
  const icon = size === "sm" ? "size-4" : size === "lg" ? "size-5" : "size-[18px]";

  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center bg-primary text-primary-foreground shadow-sm transition-transform duration-300 group-hover:scale-[1.03]",
        box,
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={icon}
        aria-hidden="true"
      >
        <path
          d="M15.8 14.9A6.4 6.4 0 0 1 9.1 8.2a6.4 6.4 0 0 1 .95-3.36A7 7 0 1 0 19.16 14a6.4 6.4 0 0 1-3.36.9Z"
          fill="currentColor"
        />
        <circle cx="16.5" cy="7.5" r="1.4" fill="currentColor" />
      </svg>
    </span>
  );
}
