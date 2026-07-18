import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth/server";
import { getAuthRedirect } from "@/lib/auth/redirect";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function AuthCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const { t } = await getT();
  const params = await searchParams;
  const destination = getAuthRedirect(params.redirect);
  const signIn = `/sign-in?redirect=${encodeURIComponent(destination)}`;
  if (params.error) {
    redirect(`${signIn}&error=${encodeURIComponent(params.error)}`);
  }

  const { data, error } = await auth.getSession();
  if (!error && data?.user && data?.session) redirect(destination);

  // Do not silently loop back to sign-in if the browser rejected the cookie
  // or the link/challenge expired. Never display verifier values here.
  return (
    <div className="mx-auto max-w-md px-4 py-32">
      <h1 className="font-display text-2xl font-semibold">
        {t("callback.title")}
      </h1>
      <p role="alert" className="mt-4 text-sm text-muted-foreground">
        {error ? t("callback.errorSession") : t("callback.errorMissing")}
      </p>
      <Link href={signIn} className="mt-6 inline-block text-primary underline">
        {t("callback.back")}
      </Link>
    </div>
  );
}
