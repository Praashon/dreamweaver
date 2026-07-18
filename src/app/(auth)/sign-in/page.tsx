import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/guard";
import { getAuthRedirect } from "@/lib/auth/redirect";
import SignInClient from "./sign-in-client";

export const dynamic = "force-dynamic";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const params = await searchParams;

  // Keep callback errors visible so a failed sign-in can be retried.
  if (!params.error) {
    const session = await getSession();
    if (session?.user && session?.session) {
      redirect(getAuthRedirect(params.redirect));
    }
  }

  return <SignInClient />;
}
