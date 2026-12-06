"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Loader2,
  Lock,
  MailCheck,
  Mail,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { gsap } from "gsap";
import { toast } from "sonner";
import { BrandMark } from "@/components/layout/brand-mark";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient, useSession } from "@/lib/auth/client";
import { getAuthCallbackURLs, getAuthRedirect } from "@/lib/auth/redirect";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

type Step = "email" | "code" | "link";
type AuthMode = "signIn" | "signUp";
type EmailMethod = "password" | "link" | "code";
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
  const containerRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<Step>("email");
  const [mode, setMode] = useState<AuthMode>("signIn");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [emailMethod, setEmailMethod] = useState<EmailMethod>("password");
  const [formError, setFormError] = useState<string | null>(null);
  const busy = sending || verifying || googleLoading;
  const callbackError = searchParams.get("error");
  const shouldRedirect = Boolean(session?.user && session?.session && !callbackError);

  useEffect(() => {
    if (shouldRedirect) {
      window.location.replace(redirectTo);
    }
  }, [shouldRedirect, redirectTo]);

  useEffect(() => {
    if (isPending || shouldRedirect) return;
    const root = containerRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-auth-enter]", {
        y: 16,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "all",
      });
    }, root);
    return () => ctx.revert();
  }, [isPending, shouldRedirect]);

  function showError(error: unknown, fallback: string) {
    const message = errorMessage(error, fallback);
    setFormError(message);
    toast.error(message);
  }

  async function submitPassword() {
    if (requestInFlight.current) return;
    const address = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) {
      toast.error(t("auth.invalidEmail"));
      return;
    }
    if (mode === "signUp" && !name.trim()) {
      toast.error(t("auth.nameRequired"));
      return;
    }
    if (password.length < 8) {
      toast.error(t("auth.passwordShort"));
      return;
    }
    requestInFlight.current = true;
    setFormError(null);
    setSending(true);
    try {
      const callbackURL = getAuthCallbackURLs(
        window.location.origin,
        redirectTo,
      ).callbackURL;
      if (mode === "signUp") {
        const { data, error } = await authClient.signUp.email({
          email: address,
          password,
          name: name.trim(),
          callbackURL,
        });
        if (error) {
          showError(error, t("auth.signUpFail"));
          return;
        }
        if (!data?.token) {
          toast.success(t("auth.signUpVerify"));
          setMode("signIn");
          setPassword("");
          return;
        }
      } else {
        const { error } = await authClient.signIn.email({
          email: address,
          password,
          callbackURL,
        });
        if (error) {
          showError(error, t("auth.signInFail"));
          return;
        }
      }
      // A full navigation avoids reusing an unauthenticated Next.js router cache.
      window.location.assign(callbackURL);
    } catch (error) {
      showError(
        error,
        mode === "signUp" ? t("auth.signUpFail") : t("auth.signInFail"),
      );
    } finally {
      setSending(false);
      requestInFlight.current = false;
    }
  }

  async function sendEmail(targetMethod: "link" | "code" = emailMethod === "link" ? "link" : "code") {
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
        targetMethod === "link"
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
      setStep(targetMethod);
      toast.success(
        targetMethod === "link" ? t("auth.sentLink") : t("auth.sentCode"),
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
    <div
      ref={containerRef}
      className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-5xl items-center gap-10 px-4 pb-12 pt-24 lg:grid-cols-2 lg:gap-16"
    >
      {/* Left: brand panel */}
      <div data-auth-enter className="hidden lg:block">
        <Link href="/" className="group flex items-center gap-3">
          <BrandMark size="lg" />
          <span className="font-display text-2xl font-medium tracking-tight">
            Dreamweaver
          </span>
        </Link>
        <h1 className="font-display mt-8 text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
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
      <div data-auth-enter className="mx-auto w-full max-w-md">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_18px_48px_-24px_var(--shadow-elevated)] sm:p-8">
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
              <div className="mb-5 grid grid-cols-2 rounded-lg border border-border bg-muted/50 p-1">
                {(["signIn", "signUp"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setMode(tab);
                      setFormError(null);
                    }}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                      mode === tab
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tab === "signIn"
                      ? t("auth.tabSignIn")
                      : t("auth.tabSignUp")}
                  </button>
                ))}
              </div>

              <h2 className="font-display text-2xl font-medium tracking-tight">
                {mode === "signUp" ? t("auth.signUpTitle") : t("auth.title")}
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

                {mode === "signUp" && (
                  <>
                    <Label htmlFor="name">{t("auth.nameLabel")}</Label>
                    <Input
                      id="name"
                      type="text"
                      autoComplete="name"
                      placeholder={t("auth.namePlaceholder")}
                      value={name}
                      disabled={busy}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </>
                )}

                <Label htmlFor="email">{t("auth.emailLabel")}</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  disabled={busy}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    if (mode === "signIn" && emailMethod !== "password") {
                      void sendEmail();
                    }
                  }}
                />

                {mode === "signUp" || emailMethod === "password" ? (
                  <>
                    <Label htmlFor="password">{t("auth.passwordLabel")}</Label>
                    <Input
                      id="password"
                      type="password"
                      autoComplete={
                        mode === "signUp" ? "new-password" : "current-password"
                      }
                      placeholder={t("auth.passwordPlaceholder")}
                      value={password}
                      disabled={busy}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && void submitPassword()
                      }
                    />
                    <Button
                      type="button"
                      onClick={() => void submitPassword()}
                      disabled={busy}
                      size="lg"
                    >
                      {sending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : mode === "signUp" ? (
                        <UserPlus className="size-4" />
                      ) : (
                        <Lock className="size-4" />
                      )}
                      {mode === "signUp"
                        ? t("auth.createAccount")
                        : t("auth.signInPassword")}
                    </Button>
                    {mode === "signIn" && (
                      <div className="flex flex-col gap-1 pt-1 text-center">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEmailMethod("code");
                            setFormError(null);
                          }}
                          className="text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline disabled:opacity-50"
                        >
                          {t("auth.useCode")}
                        </button>
                        {magicLinkEnabled && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setEmailMethod("link");
                              setFormError(null);
                            }}
                            className="text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline disabled:opacity-50"
                          >
                            {t("auth.useLink")}
                          </button>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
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
                    <div className="flex flex-col gap-1 text-center">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setEmailMethod("password");
                          setFormError(null);
                        }}
                        className="text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline disabled:opacity-50"
                      >
                        {t("auth.usePassword")}
                      </button>
                      {magicLinkEnabled && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEmailMethod(
                              emailMethod === "link" ? "code" : "link",
                            );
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
                  onClick={() =>
                    void sendEmail(step === "link" ? "link" : "code")
                  }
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
