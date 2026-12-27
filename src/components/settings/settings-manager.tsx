"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Check,
  ExternalLink,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import { gsap } from "gsap";
import { toast } from "sonner";
import {
  deleteApiKey,
  saveApiKey,
  setDefaultProvider,
  type SettingsState,
} from "@/app/actions/settings";
import { scanFreeModels, type FreeModelsResult } from "@/app/actions/models";
import { PROVIDER_META } from "@/lib/ai/provider-meta";
import { AI_PROVIDERS, type AiProvider } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

type FreeModelOption = { id: string; name: string; contextLength: number };

export function SettingsManager({
  initialState,
  initialFreeModels,
}: {
  initialState: SettingsState;
  defaultEmail: string;
  displayName: string;
  /** Seed data from the server render no scan needed on mount. */
  initialFreeModels: FreeModelsResult;
}) {
  const t = useT();
  const router = useRouter();
  const [state, setState] = useState(initialState);
  const [keyDrafts, setKeyDrafts] = useState<Record<string, string>>({});
  const [modelDrafts, setModelDrafts] = useState<Record<string, string>>({});
  const [savingProvider, setSavingProvider] = useState<AiProvider | null>(null);
  const [, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-settings-card]", {
        y: 16,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "all",
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // ── OpenRouter live free-model scan (seeded from the server) ────────────
  const [orModels, setOrModels] = useState<FreeModelOption[]>(
    initialFreeModels.models,
  );
  const [orStale, setOrStale] = useState(initialFreeModels.stale);
  const [orScanning, setOrScanning] = useState(false);

  async function runScan() {
    setOrScanning(true);
    try {
      const result = await scanFreeModels(true);
      setOrModels(result.models);
      setOrStale(result.stale);
      if (result.stale) {
        toast.warning(t("settings.scanStale"), { duration: 6000 });
      } else {
        toast.success(t("settings.scanFound", { n: result.models.length }));
      }
    } catch {
      toast.error(t("settings.scanFail"));
    } finally {
      setOrScanning(false);
    }
  }

  function flashSuccess(el: HTMLElement | null) {
    if (!el) return;
    gsap.fromTo(
      el,
      { boxShadow: "0 0 0 2px var(--secondary)" },
      {
        boxShadow: "0 0 0 0px var(--secondary)",
        duration: 1.2,
        ease: "power2.out",
      },
    );
  }

  async function onSave(provider: AiProvider) {
    const apiKey = (keyDrafts[provider] ?? "").trim();
    if (apiKey.length < 10) {
      toast.error(t("settings.keyShort"));
      return;
    }
    setSavingProvider(provider);
    const model =
      modelDrafts[provider] ??
      (state.defaultProvider === provider
        ? (state.defaultModel ?? PROVIDER_META[provider].defaultModel)
        : PROVIDER_META[provider].defaultModel);
    const result = await saveApiKey({
      provider,
      apiKey,
      model,
    });
    setSavingProvider(null);
    if (!result.ok) {
      toast.error(result.error ?? t("settings.saveFail"));
      return;
    }
    setKeyDrafts((d) => ({ ...d, [provider]: "" }));
    setState((s) => ({
      ...s,
      defaultProvider: provider,
      defaultModel: model,
      keys: s.keys.map((k) =>
        k.provider === provider
          ? {
              ...k,
              hint: `••••${apiKey.slice(-6)}`,
              updatedAt: new Date().toISOString(),
            }
          : k,
      ),
    }));
    toast.success(
      t("settings.saved", { provider: PROVIDER_META[provider].label }),
    );
    startTransition(() => router.refresh());
  }

  async function onDelete(provider: AiProvider) {
    if (
      !window.confirm(
        t("settings.removeConfirm", { provider: PROVIDER_META[provider].label }),
      )
    ) {
      return;
    }
    const result = await deleteApiKey({ provider });
    if (!result.ok) {
      toast.error(result.error ?? t("settings.removeFail"));
      return;
    }
    setState((s) => ({
      ...s,
      keys: s.keys.map((k) =>
        k.provider === provider ? { ...k, hint: "", updatedAt: "" } : k,
      ),
      defaultProvider:
        s.defaultProvider === provider ? "gemini" : s.defaultProvider,
      defaultModel: s.defaultProvider === provider ? null : s.defaultModel,
    }));
    // The server reset this engine's model, so drop any stale pick.
    setModelDrafts((d) => ({
      ...d,
      [provider]: PROVIDER_META[provider].defaultModel,
    }));
    toast.success(t("settings.removed"));
    startTransition(() => router.refresh());
  }

  async function onMakeDefault(provider: AiProvider, model?: string) {
    setSavingProvider(provider);
    try {
      const result = await setDefaultProvider({ provider, model });
      if (!result.ok) {
        toast.error(result.error ?? t("settings.switchFail"));
        return;
      }
      setState((s) => ({
        ...s,
        defaultProvider: provider,
        defaultModel: model ?? null,
      }));
      toast.success(
        t("settings.modelSaved", { provider: PROVIDER_META[provider].label }),
      );
      startTransition(() => router.refresh());
    } catch {
      toast.error(t("settings.modelFail"));
    } finally {
      setSavingProvider(null);
    }
  }

  return (
    <div ref={rootRef} className="mt-7 grid gap-5">
      {/* 3-Engine Visual Status Strip */}
      <div
        data-settings-card
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {AI_PROVIDERS.map((provider) => {
          const meta = PROVIDER_META[provider];
          const keyState = state.keys.find((k) => k.provider === provider);
          const usable = Boolean(keyState?.hint || keyState?.hasServerKey);
          const isDefault = state.defaultProvider === provider;
          return (
            <button
              key={provider}
              type="button"
              onClick={() =>
                document
                  .getElementById(`engine-${provider}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-left transition-all duration-200 hover:border-primary/50",
                isDefault
                  ? "border-primary/50 bg-primary-softer"
                  : "border-border",
              )}
            >
              <div className="min-w-0">
                <p className="font-display truncate text-base font-medium">
                  {meta.label}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {!usable
                    ? t("settings.notConfigured")
                    : isDefault
                      ? t("settings.active")
                      : t("settings.connected")}
                </p>
              </div>
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-lg",
                  isDefault && usable
                    ? "bg-primary text-primary-foreground"
                    : usable
                      ? "bg-primary-soft text-primary"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {isDefault && usable ? (
                  <Star className="size-4 fill-current" />
                ) : usable ? (
                  <Check className="size-4" />
                ) : (
                  <KeyRound className="size-4" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {AI_PROVIDERS.map((provider) => {
        const meta = PROVIDER_META[provider];
        const keyState = state.keys.find((k) => k.provider === provider);
        const hasKey = Boolean(keyState?.hint);
        const usable = hasKey || Boolean(keyState?.hasServerKey);
        const isDefault = state.defaultProvider === provider;
        const selectedModel =
          modelDrafts[provider] ??
          (isDefault
            ? (state.defaultModel ?? meta.defaultModel)
            : meta.defaultModel);

        return (
          <Card
            key={provider}
            id={`engine-${provider}`}
            data-settings-card
            className={cn(
              "card-dream relative overflow-hidden",
              isDefault && "border-primary/45",
            )}
          >
            {isDefault && usable && (
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                <Star className="size-3 fill-current" /> {t("settings.active")}
              </span>
            )}
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center gap-3 pr-24 sm:pr-28">
                <span
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-xl",
                    isDefault
                      ? "bg-primary-soft text-primary"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <KeyRound className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-medium">
                    {meta.label}
                  </h3>
                  <p className="truncate text-xs text-muted-foreground">
                    {hasKey
                      ? t("settings.keyOnFile", { hint: keyState?.hint ?? "" })
                      : t("settings.noKey", { host: new URL(meta.docsUrl).host })}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor={`key-${provider}`}>
                    {t("settings.apiKey")}{" "}
                    <span className="text-muted-foreground">
                      {t("settings.replace")}
                    </span>
                  </Label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      id={`key-${provider}`}
                      type="password"
                      autoComplete="off"
                      placeholder={meta.keyPrefixHint}
                      value={keyDrafts[provider] ?? ""}
                      onChange={(e) =>
                        setKeyDrafts((d) => ({
                          ...d,
                          [provider]: e.target.value,
                        }))
                      }
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      onClick={(e) => {
                        onSave(provider);
                        flashSuccess(
                          (e.currentTarget.closest(
                            ".card-dream",
                          ) as HTMLElement) ?? null,
                        );
                      }}
                      disabled={savingProvider === provider}
                    >
                      {savingProvider === provider ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Check className="size-4" />
                      )}
                      {hasKey ? t("settings.update") : t("settings.saveKey")}
                    </Button>
                  </div>
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`model-${provider}`}>{t("settings.model")}</Label>
                    {provider === "openrouter" && (
                      <button
                        type="button"
                        onClick={() => void runScan()}
                        disabled={orScanning}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline disabled:opacity-50"
                      >
                        <RefreshCw
                          className={cn("size-3", orScanning && "animate-spin")}
                        />
                        {orScanning ? t("settings.scanning") : t("settings.scan")}
                      </button>
                    )}
                  </div>

                  {provider === "openrouter" ? (
                    <>
                      <Select
                        id={`model-${provider}`}
                        value={selectedModel}
                        onValueChange={(v) =>
                          setModelDrafts((d) => ({
                            ...d,
                            [provider]: v,
                          }))
                        }
                        options={[
                          ...(selectedModel &&
                          !orModels.some((m) => m.id === selectedModel)
                            ? [
                                {
                                  value: selectedModel,
                                  label: t("settings.currentGone", { id: selectedModel }),
                                },
                              ]
                            : []),
                          ...orModels.map((model) => ({
                            value: model.id,
                            label: model.contextLength
                              ? t("settings.context", {
                                  name: model.name,
                                  k: Math.round(model.contextLength / 1000),
                                })
                              : model.name,
                          })),
                        ]}
                        placeholder={
                          orScanning
                            ? t("settings.scanningPlaceholder")
                            : t("settings.pickFree")
                        }
                      />
                      <p className="text-xs text-muted-foreground">
                        {orStale
                          ? t("settings.stale")
                          : t("settings.available", { n: orModels.length })}
                      </p>
                    </>
                  ) : (
                    <Select
                      id={`model-${provider}`}
                      value={selectedModel}
                      onValueChange={(v) =>
                        setModelDrafts((d) => ({
                          ...d,
                          [provider]: v,
                        }))
                      }
                      options={meta.models.map((model) => ({
                        value: model.id,
                        label: `${model.label} · ${t(model.note)}`,
                      }))}
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {(!isDefault ||
                    selectedModel !==
                      (state.defaultModel ?? meta.defaultModel)) && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onMakeDefault(provider, selectedModel)}
                      disabled={savingProvider !== null}
                    >
                      <BadgeCheck className="size-4" />{" "}
                      {isDefault ? t("settings.useModel") : t("settings.useEngine")}
                    </Button>
                  )}
                  {hasKey && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(provider)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-4" /> {t("settings.remove")}
                    </Button>
                  )}
                  <a
                    href={meta.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
                  >
                    {t("settings.getKey")} <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      <Card data-settings-card className="border-dashed">
        <CardContent className="flex items-start gap-3 p-5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
            <ShieldCheck className="size-4" />
          </span>
          <p>{t("settings.footer")}</p>
        </CardContent>
      </Card>
    </div>
  );
}
