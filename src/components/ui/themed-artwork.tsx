import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Renders paired light and dark editorial artwork using CSS (`dark:` variants)
 * so theme switches update instantaneously with zero hydration mismatch.
 */
export function ThemedArtwork({
  lightSrc,
  darkSrc,
  alt = "",
  priority = false,
  sizes,
  className,
}: {
  lightSrc: string;
  darkSrc: string;
  alt?: string;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  return (
    <>
      <Image
        src={lightSrc}
        alt={alt}
        fill
        priority={priority}
        unoptimized={lightSrc.endsWith(".svg")}
        sizes={sizes}
        className={cn("block object-cover dark:hidden", className)}
      />
      <Image
        src={darkSrc}
        alt={alt}
        fill
        priority={priority}
        unoptimized={darkSrc.endsWith(".svg")}
        sizes={sizes}
        className={cn("hidden object-cover dark:block", className)}
      />
    </>
  );
}
