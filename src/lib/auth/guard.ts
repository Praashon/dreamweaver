import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";

type NeonUser = {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
};

/** Returns the current session or null. Safe in server components. */
export async function getSession() {
  const { data, error } = await auth.getSession();
  if (error) {
    // A provider/network failure is not a signed-out session. Hiding it caused
    // successful sign-ins to appear to loop back to the login page.
    throw new Error("Unable to check your sign-in session. Please try again.", {
      cause: error,
    });
  }
  return data ?? null;
}

/** Returns the current user or null. */
export async function getCurrentUser(): Promise<NeonUser | null> {
  const session = await getSession();
  return (session?.user as NeonUser) ?? null;
}

/** Guards a server component: redirects to /sign-in when unauthenticated. */
export async function requireUser(redirectTo?: string) {
  const user = await getCurrentUser();
  if (!user) {
    const params = redirectTo
      ? `?redirect=${encodeURIComponent(redirectTo)}`
      : "";
    redirect(`/sign-in${params}`);
  }
  return user;
}
