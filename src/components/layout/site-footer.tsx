import Link from "next/link";
import { BrandMark } from "@/components/layout/brand-mark";
import { getT } from "@/lib/i18n/server";

export async function SiteFooter() {
  const { t } = await getT();
  return (
    <footer className="border-t border-border/80 bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row">
        <div className="flex items-center gap-3">
          <BrandMark size="sm" />
          <div>
            <p className="font-display text-base font-medium">Dreamweaver</p>
            <p className="text-xs text-muted-foreground">
              {t("footer.tagline")}
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <Link href="/dream" className="transition-colors hover:text-primary">
            {t("nav.interpret")}
          </Link>
          <Link href="/dashboard" className="transition-colors hover:text-primary">
            {t("nav.journal")}
          </Link>
          <Link href="/settings" className="transition-colors hover:text-primary">
            {t("nav.settings")}
          </Link>
        </nav>

        <p className="text-xs text-muted-foreground">
          {t("footer.copyright", { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
