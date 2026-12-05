import * as React from "react";
import {
  Activity,
  ArrowUpRight,
  Home,
  MoreHorizontal,
  Plus,
  Settings,
  Shuffle,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CodePanel } from "@/components/code-panel";
import { normalizeHex } from "@/lib/color";
import { cn, copyToClipboard } from "@/lib/utils";
import {
  MOBILE_ROLE_KEYS,
  MOBILE_THEMES,
  MOBILE_VARIANTS,
  generateMobilePalette,
  paletteToCss,
  paletteToJson,
  paletteToTailwind,
  parseMobilePalette,
  serializeMobilePalette,
  type MobilePalette,
  type MobileTheme,
  type MobileVariant,
} from "@/tools/mobile-palette/mobile-palette-data";

const VARIANT_KEYS: Record<MobileVariant, string> = {
  soft: "mobilePalette.soft",
  vivid: "mobilePalette.vivid",
  mono: "mobilePalette.mono",
};

const THEME_KEYS: Record<MobileTheme, string> = {
  light: "mobilePalette.light",
  dark: "mobilePalette.dark",
};

function PhonePreview({ palette }: { palette: MobilePalette }) {
  const { t } = useTranslation();

  return (
    <div
      role="img"
      aria-label={t("mobilePalette.preview")}
      className="mx-auto w-full max-w-[300px]"
    >
      <div className="rounded-[2rem] border border-white/10 bg-[#211820] p-2 shadow-[0_25px_60px_-25px_rgba(33,24,32,0.75)]">
        <div
          className="overflow-hidden rounded-[1.55rem]"
          style={{
            backgroundColor: palette.background,
            color: palette.text,
          }}
        >
          <div
            className="flex items-center justify-between px-5 pb-1 pt-3 text-[8px] font-medium"
            style={{ color: palette.muted }}
          >
            <span>9:41</span>
            <span className="flex items-center gap-1" aria-hidden="true">
              <span
                className="h-1.5 w-0.5 rounded-full"
                style={{ backgroundColor: palette.muted }}
              />
              <span
                className="h-2 w-0.5 rounded-full"
                style={{ backgroundColor: palette.muted }}
              />
              <span
                className="h-2.5 w-0.5 rounded-full"
                style={{ backgroundColor: palette.muted }}
              />
              <span
                className="ml-1 h-2 w-3.5 rounded-[2px] border"
                style={{ borderColor: palette.muted }}
              />
            </span>
          </div>

          <div className="px-5 pt-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px]" style={{ color: palette.muted }}>
                  {t("mobilePalette.previewGreeting")}
                </p>
                <p className="mt-0.5 text-[16px] font-medium tracking-tight">
                  susa~
                </p>
              </div>
              <span
                className="grid size-9 place-items-center rounded-full text-[11px] font-medium"
                style={{
                  backgroundColor: palette.primary,
                  color: palette.onPrimary,
                }}
              >
                S
              </span>
            </div>

            <div
              className="mt-4 rounded-2xl p-4"
              style={{
                backgroundColor: palette.primary,
                color: palette.onPrimary,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[8px] uppercase tracking-[0.14em]">
                  {t("mobilePalette.previewBalance")}
                </span>
                <span
                  className="rounded-full px-1.5 py-0.5 text-[8px] font-medium"
                  style={{
                    backgroundColor: palette.accent,
                    color: palette.onAccent,
                  }}
                >
                  {t("mobilePalette.previewChange")}
                </span>
              </div>
              <p className="mt-4 text-[23px] font-semibold tracking-[-0.04em]">
                {t("mobilePalette.previewBalanceAmount")}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { label: t("mobilePalette.previewSend"), icon: ArrowUpRight },
                { label: t("mobilePalette.previewTopUp"), icon: Plus },
                { label: "…", icon: MoreHorizontal },
              ].map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-1.5 rounded-xl border py-2.5"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  }}
                >
                  <span
                    className="grid size-7 place-items-center rounded-full"
                    style={{
                      backgroundColor: palette.background,
                      color: palette.primary,
                    }}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[8px]" style={{ color: palette.muted }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <div
              className="mt-4 rounded-2xl border p-3"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-medium">
                  {t("mobilePalette.previewRecent")}
                </p>
                <span className="text-[8px]" style={{ color: palette.muted }}>
                  24.06
                </span>
              </div>
              {[
                {
                  label: t("mobilePalette.previewItem1"),
                  amount: t("mobilePalette.previewAmount1"),
                  color: palette.primary,
                },
                {
                  label: t("mobilePalette.previewItem2"),
                  amount: t("mobilePalette.previewAmount2"),
                  color: palette.accent,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="mt-2 flex items-center justify-between gap-2 border-t pt-2"
                  style={{ borderColor: palette.border }}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="size-6 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span className="text-[9px]">{item.label}</span>
                  </span>
                  <span className="text-[9px] font-medium">{item.amount}</span>
                </div>
              ))}
            </div>

            <div
              className="mt-4 flex items-center justify-around border-t py-3"
              style={{ borderColor: palette.border }}
            >
              <Home
                className="size-4"
                style={{ color: palette.primary }}
                aria-hidden="true"
              />
              <Activity
                className="size-4"
                style={{ color: palette.muted }}
                aria-hidden="true"
              />
              <Settings
                className="size-4"
                style={{ color: palette.muted }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MobilePaletteWorkspace() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = React.useMemo(
    () => parseMobilePalette(searchParams),
    [searchParams],
  );
  const [base, setBase] = React.useState(initial.base);
  const [variant, setVariant] = React.useState<MobileVariant>(initial.variant);
  const [mode, setMode] = React.useState<MobileTheme>(initial.mode);
  const [hexDraft, setHexDraft] = React.useState(initial.base);
  const lastSerializedRef = React.useRef(
    serializeMobilePalette(initial.base, initial.variant, initial.mode),
  );

  const palette = React.useMemo(
    () => generateMobilePalette(base, variant, mode),
    [base, mode, variant],
  );
  const invalidHex = normalizeHex(hexDraft) === null;

  React.useEffect(() => {
    setHexDraft(base);
  }, [base]);

  React.useEffect(() => {
    const serialized = serializeMobilePalette(base, variant, mode);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(new URLSearchParams(serialized), { replace: true });
      lastSerializedRef.current = serialized;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [base, mode, setSearchParams, variant]);

  const updateBase = (value: string) => {
    const normalized = normalizeHex(value);
    if (normalized) {
      setBase(normalized);
      setHexDraft(normalized);
    }
  };

  const randomize = () => {
    const value = Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, "0")
      .toUpperCase();
    updateBase(`#${value}`);
  };

  const copyToken = async (value: string) => {
    const copied = await copyToClipboard(value);
    if (copied) {
      toast.success(`${t("mobilePalette.copied")}: ${value}`);
    } else {
      toast.error(t("mobilePalette.copyFailed"));
    }
  };

  return (
    <>
      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <figure className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <figcaption className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
                  </span>
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("mobilePalette.preview")}
                  </h2>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t("mobilePalette.previewMeta")}
                  </span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {t(VARIANT_KEYS[variant])} · {t(THEME_KEYS[mode])}
                </span>
              </figcaption>

              <div className="preview-surface-light flex min-h-[660px] items-center justify-center p-5 sm:p-8">
                <PhonePreview palette={palette} />
              </div>
            </figure>
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <h2 className="text-[13px] font-medium tracking-tight">
                  {t("mobilePalette.baseColor")}
                </h2>
                <div className="mt-3 flex items-end gap-2">
                  <label
                    className="relative size-11 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border/80 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card"
                    style={{ backgroundColor: base }}
                  >
                    <input
                      type="color"
                      value={normalizeHex(base) ?? "#000000"}
                      onChange={(event) => updateBase(event.target.value)}
                      aria-label={t("mobilePalette.baseColor")}
                      className="absolute inset-0 size-full cursor-pointer opacity-0"
                    />
                  </label>
                  <div className="min-w-0 flex-1">
                    <Label htmlFor="mobile-palette-hex">
                      {t("mobilePalette.hex")}
                    </Label>
                    <Input
                      id="mobile-palette-hex"
                      value={hexDraft}
                      onChange={(event) => {
                        setHexDraft(event.target.value);
                        const normalized = normalizeHex(event.target.value);
                        if (normalized) {
                          setBase(normalized);
                        }
                      }}
                      onBlur={() => {
                        const normalized = normalizeHex(hexDraft);
                        setHexDraft(normalized ?? base);
                      }}
                      aria-invalid={invalidHex}
                      aria-describedby={
                        invalidHex ? "mobile-palette-hex-error" : undefined
                      }
                      spellCheck={false}
                      autoComplete="off"
                      className="mt-1 h-9 font-mono text-[11px] uppercase"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={randomize}
                    aria-label={t("mobilePalette.random")}
                    title={t("mobilePalette.random")}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border/80 text-muted-foreground transition-colors hover:border-fig/25 hover:bg-accent/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <Shuffle className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                {invalidHex ? (
                  <p
                    id="mobile-palette-hex-error"
                    className="mt-2 text-[10px] text-destructive"
                  >
                    {t("mobilePalette.invalidHex")}
                  </p>
                ) : null}

                <div className="mt-4">
                  <Label>{t("mobilePalette.variant")}</Label>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {MOBILE_VARIANTS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={variant === item}
                        onClick={() => setVariant(item)}
                        className={cn(
                          "rounded-md border px-1.5 py-2 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          variant === item
                            ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                            : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                        )}
                      >
                        {t(VARIANT_KEYS[item])}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <Label>{t("mobilePalette.mode")}</Label>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {MOBILE_THEMES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={mode === item}
                        onClick={() => setMode(item)}
                        className={cn(
                          "rounded-md border px-2 py-2 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          mode === item
                            ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                            : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                        )}
                      >
                        {t(THEME_KEYS[item])}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="p-4 sm:p-5">
                <h2 className="text-[13px] font-medium tracking-tight">
                  {t("mobilePalette.tokens")}
                </h2>
                <div className="mt-3 grid gap-1">
                  {MOBILE_ROLE_KEYS.map(({ key, labelKey }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => void copyToken(palette[key])}
                      className="flex items-center gap-2.5 rounded-md border border-transparent px-1.5 py-1.5 text-left transition-colors hover:border-border/70 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span
                        className="size-5 shrink-0 rounded-md border border-black/10"
                        style={{ backgroundColor: palette[key] }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 truncate text-[10px] text-muted-foreground">
                        {t(labelKey)}
                      </span>
                      <code className="font-mono text-[9px] uppercase text-foreground">
                        {palette[key]}
                      </code>
                      <span className="sr-only">
                        {t("mobilePalette.copyToken", {
                          name: t(labelKey),
                        })}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-3 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {t("mobilePalette.urlSynced")}
                </p>
              </section>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel
              title={t("mobilePalette.codeTitle")}
              formats={[
                {
                  id: "css",
                  label: t("mobilePalette.css"),
                  code: paletteToCss(palette),
                  note: "--app-*",
                },
                {
                  id: "tailwind",
                  label: t("mobilePalette.tailwind"),
                  code: paletteToTailwind(palette),
                  note: "colors.app",
                },
                {
                  id: "json",
                  label: t("mobilePalette.json"),
                  code: paletteToJson(palette),
                  note: "JSON",
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("mobilePalette.urlSynced")}
          </p>
          <p>
            {t("home.suggestTitle")}{" "}
            <Link
              to="/suggest"
              className="link-underline font-medium text-foreground"
            >
              {t("home.suggestCta")}
            </Link>
          </p>
        </div>
      </section>

      <section className="container-page pb-16 sm:pb-24">
        <div className="grid gap-10 border-t border-border/60 pt-12 lg:grid-cols-[200px_1fr] lg:gap-16">
          <div>
            <p className="eyebrow">{t("mobilePalette.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Mobile
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("mobilePalette.tipsTitle")}
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {(
                [
                  ["01", "tip1Title", "tip1Text"],
                  ["02", "tip2Title", "tip2Text"],
                  ["03", "tip3Title", "tip3Text"],
                ] as const
              ).map(([number, titleKey, textKey]) => (
                <div
                  key={number}
                  className="rounded-2xl border border-border/80 bg-card p-5 shadow-card"
                >
                  <span className="font-mono text-[9px] tracking-widest text-muted-foreground">
                    {number}
                  </span>
                  <h3 className="mt-3 text-[15px] font-medium tracking-tight">
                    {t(`mobilePalette.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`mobilePalette.${textKey}`)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
