"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Loader2,
  MailCheck,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient, useSession } from "@/lib/auth/client";
import { getAuthCallbackURLs, getAuthRedirect } from "@/lib/auth/redirect";
import { useI18n } from "@/lib/i18n/client";

type Step = "email" | "code" | "link";
type EmailMethod = "link" | "code";
const magicLinkEnabled =
  process.env.NEXT_PUBLIC_NEON_AUTH_MAGIC_LINK_ENABLED === "true";

function errorMessage(error: unknown, fallback: string): string {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message || fallback;
  }
  return fallback;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52Z"
      />
    </svg>
  );
}

export default function SignInClient() {
  return (
    <Suspense fallback={<SignInSkeleton />}>
      <SignInForm />
    </Suspense>
  );
}

function SignInSkeleton() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-24">
      <div className="h-96 animate-pulse rounded-2xl border border-border bg-muted/50" />
    </div>
  );
}

function SignInForm() {
  const { t, rich } = useI18n();
  const searchParams = useSearchParams();
  const redirectTo = getAuthRedirect(searchParams.get("redirect"));
  const { data: session, isPending } = useSession();
  const requestInFlight = useRef(false);

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [emailMethod, setEmailMethod] = useState<EmailMethod>(
    magicLinkEnabled ? "link" : "code",
  );
  const [formError, setFormError] = useState<string | null>(null);
  const busy = sending || verifying || googleLoading;
  const callbackError = searchParams.get("error");
  const shouldRedirect = Boolean(session?.user && session?.session && !callbackError);

  useEffect(() => {
    if (shouldRedirect) {
      window.location.replace(redirectTo);
    }
  }, [shouldRedirect, redirectTo]);

  function showError(error: unknown, fallback: string) {
    const message = errorMessage(error, fallback);
    setFormError(message);
    toast.error(message);
  }

  async function sendEmail() {
    if (requestInFlight.current) return;
    const address = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) {
      toast.error(t("auth.invalidEmail"));
      return;
    }
    requestInFlight.current = true;
    setFormError(null);
    setSending(true);
    try {
      const result =
        emailMethod === "link"
          ? await authClient.signIn.magicLink({
              email: address,
              ...getAuthCallbackURLs(window.location.origin, redirectTo),
            })
          : await authClient.emailOtp.sendVerificationOtp({
              email: address,
              type: "sign-in",
            });
      if (result.error) {
        showError(result.error, t("auth.sendFail"));
        return;
      }
      setEmail(address);
      setCode("");
      setStep(emailMethod);
      toast.success(
        emailMethod === "link" ? t("auth.sentLink") : t("auth.sentCode"),
      );
    } catch (error) {
      showError(error, t("auth.sendFailNetwork"));
    } finally {
      setSending(false);
      requestInFlight.current = false;
    }
  }

  async function verify() {
    if (requestInFlight.current) return;
    if (code.trim().length < 4) {
      toast.error(t("auth.codeShort"));
      return;
    }
    requestInFlight.current = true;
    setFormError(null);
    setVerifying(true);
    try {
      const { error } = await authClient.signIn.emailOtp({
        email: email.trim(),
        otp: code.trim(),
      });
      if (error) {
        showError(error, t("auth.codeBad"));
        return;
      }
      // A full navigation avoids reusing an unauthenticated Next.js router cache.
      window.location.assign(
        getAuthCallbackURLs(window.location.origin, redirectTo).callbackURL,
      );
    } catch (error) {
      showError(error, t("auth.verifyFail"));
    } finally {
      setVerifying(false);
      requestInFlight.current = false;
    }
  }

  async function google() {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setFormError(null);
    setGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        ...getAuthCallbackURLs(window.location.origin, redirectTo),
      });
      if (error)
        showError(error, t("auth.googleFail"));
    } catch (error) {
      showError(error, t("auth.googleFailNetwork"));
    } finally {
      setGoogleLoading(false);
      requestInFlight.current = false;
    }
  }

  // Keep the form hidden until the session is known and during navigation.
  if (isPending || shouldRedirect) return <SignInSkeleton />;

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-5xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:gap-16">
      {/* Left: brand panel */}
      <div className="hidden lg:block">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="size-5" />
          </span>
          <span className="font-display text-xl font-semibold">
            Dreamweaver
          </span>
        </Link>
        <h1 className="font-display mt-8 text-3xl font-semibold leading-tight tracking-tight">
          {t("auth.hero.title")}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t("auth.hero.body")}
        </p>
        <ul className="mt-8 space-y-4">
          {[
            {
              icon: Mail,
              title: t("auth.f1.title"),
              body: magicLinkEnabled
                ? t("auth.f1.bodyBoth")
                : t("auth.f1.bodyCode"),
            },
            {
              icon: ShieldCheck,
              title: t("auth.f2.title"),
              body: t("auth.f2.body"),
            },
            {
              icon: BookOpen,
              title: t("auth.f3.title"),
              body: t("auth.f3.body"),
            },
          ].map((item) => (
            <li key={item.title} className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                <item.icon className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Right: the form */}
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          {(formError || callbackError) && (
            <p
              role="alert"
              className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {formError ||
                t("auth.callbackError", { error: callbackError ?? "" })}
            </p>
          )}
          {step === "email" ? (
            <>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                {t("auth.title")}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {t("auth.newHere")}
              </p>

              <div className="mt-6 grid gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-12"
                  onClick={google}
                  disabled={busy}
                >
                  {googleLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <GoogleMark />
                  )}
                  {t("auth.google")}
                </Button>

                <div className="my-2 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="h-px flex-1 bg-border" />
                  {t("auth.orEmail")}
                  <span className="h-px flex-1 bg-border" />
                </div>

                <Label htmlFor="email">{t("auth.emailLabel")}</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  disabled={busy}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && void sendEmail()}
                />
                <Button
                  type="button"
                  onClick={() => void sendEmail()}
                  disabled={busy}
                  size="lg"
                >
                  {sending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <MailCheck className="size-4" />
                  )}
                  {emailMethod === "link"
                    ? t("auth.sendLink")
                    : t("auth.sendCode")}
                </Button>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {emailMethod === "link"
                    ? t("auth.hintLink")
                    : t("auth.hintCode")}
                </p>
                {magicLinkEnabled && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setEmailMethod(emailMethod === "link" ? "code" : "link");
                      setFormError(null);
                    }}
                    className="text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline disabled:opacity-50"
                  >
                    {emailMethod === "link"
                      ? t("auth.useCode")
                      : t("auth.useLink")}
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                {t("auth.checkTitle")}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {rich("auth.checkBody", {
                  email: (
                    <span className="font-medium text-foreground">{email}</span>
                  ),
                })}{" "}
                {step === "code" ? t("auth.enterCode") : t("auth.openLink")}
              </p>

              <div className="mt-6 grid gap-3">
                {step === "code" && (
                  <>
                    <Label htmlFor="code">{t("auth.codeLabel")}</Label>
                    <Input
                      id="code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="123456"
                      value={code}
                      disabled={busy}
                      onChange={(e) => setCode(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && void verify()}
                      className="text-center text-lg tracking-[0.4em]"
                    />
                    <Button
                      type="button"
                      onClick={() => void verify()}
                      disabled={busy}
                      size="lg"
                    >
                      {verifying ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <ArrowRight className="size-4" />
                      )}
                      {t("auth.verify")}
                    </Button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => void sendEmail()}
                  disabled={busy}
                  className="text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline disabled:opacity-50"
                >
                  {sending
                    ? t("auth.sending")
                    : step === "code"
                      ? t("auth.resendCode")
                      : t("auth.resendLink")}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setStep("email");
                    setCode("");
                    setFormError(null);
                  }}
                  className="text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                >
                  {t("auth.differentEmail")}
                </button>
              </div>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          {t("auth.terms")}
        </p>
      </div>
    </div>
  );
}
