import * as React from "react";
import type { CopyIconHandle } from "lucide-animated";
import { CopyIcon } from "lucide-animated";
import { Check, RotateCcw } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  RATIO_OPTIONS,
  TYPE_SCALE_LIMITS,
  generateTypeScale,
  generateTypeScaleCss,
  generateTypeScaleTailwind,
  type TypeScaleSettings,
  type TypeScaleToken,
} from "@/tools/type-scale/type-scale-data";
import { cn, copyToClipboard } from "@/lib/utils";

function formatNumber(value: number, precision = 2): string {
  return Number(value.toFixed(precision)).toString();
}

function tokenValue(
  token: TypeScaleToken,
  settings: TypeScaleSettings,
): string {
  if (settings.fluid) {
    return `${formatNumber(token.minPx, 1)}–${formatNumber(token.maxPx, 1)} px`;
  }
  return `${formatNumber(token.minPx, 1)} px`;
}

interface RangeFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  onChange: (value: number) => void;
}

function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}: RangeFieldProps) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground">
          {label}
        </span>
        <span className="font-mono text-[10px] tabular-nums text-foreground">
          {display}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(values) => onChange(values[0] ?? value)}
        thumbLabel={label}
        aria-label={label}
      />
    </div>
  );
}

interface TypePreviewProps {
  tokens: TypeScaleToken[];
  settings: TypeScaleSettings;
}

function TypePreview({ tokens, settings }: TypePreviewProps) {
  const { t } = useTranslation();
  const tokenMap = new Map(tokens.map((token) => [token.key, token]));
  const display = tokenMap.get("display") ?? tokens[0];
  const h1 = tokenMap.get("h1") ?? tokens[1];
  const h2 = tokenMap.get("h2") ?? tokens[2];
  const body = tokenMap.get("body") ?? tokens[5];
  const caption = tokenMap.get("caption") ?? tokens[6];

  if (!display || !h1 || !h2 || !body || !caption) {
    return null;
  }

  return (
    <figure className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
      <figcaption className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
          </span>
          <h2 className="text-[13px] font-medium tracking-tight">
            {t("typeScale.preview")}
          </h2>
          <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            {settings.fluid
              ? `${settings.minBase}–${settings.maxBase} px`
              : `${settings.baseSize} px`}
            <span className="mx-1.5 text-border">/</span>×{settings.ratio}
          </span>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          {t("typeScale.previewMeta")}
        </span>
      </figcaption>

      <div className="relative min-h-[450px] overflow-hidden bg-card px-6 py-10 sm:px-10 sm:py-14">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border border-fig/[0.08]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-14 size-52 rounded-full border border-fig/[0.06]"
        />

        <div className="relative max-w-[570px]">
          <p
            className="font-mono uppercase tracking-[0.16em] text-fig-soft"
            style={{
              fontSize: caption.cssSize,
              lineHeight: caption.lineHeight,
            }}
          >
            {t("typeScale.previewEyebrow")}
          </p>
          <h3
            className="mt-6 max-w-[16ch] text-balance font-medium tracking-[-0.055em] text-foreground"
            style={{ fontSize: h1.cssSize, lineHeight: h1.lineHeight }}
          >
            {t("typeScale.previewTitle")}
          </h3>
          <p
            className="mt-6 max-w-[52ch] text-pretty text-muted-foreground"
            style={{ fontSize: body.cssSize, lineHeight: body.lineHeight }}
          >
            {t("typeScale.previewParagraph")}
          </p>
          <div className="mt-9 border-t border-border/70 pt-6">
            <h4
              className="font-medium tracking-tight text-foreground"
              style={{ fontSize: h2.cssSize, lineHeight: h2.lineHeight }}
            >
              {t("typeScale.previewSubheading")}
            </h4>
            <p
              className="mt-2 max-w-[48ch] text-muted-foreground"
              style={{
                fontSize: body.cssSize,
                lineHeight: body.lineHeight,
              }}
            >
              {t("typeScale.previewSubtext")}
            </p>
          </div>
          <p
            className="mt-8 font-mono uppercase tracking-[0.12em] text-muted-foreground"
            style={{
              fontSize: caption.cssSize,
              lineHeight: caption.lineHeight,
            }}
          >
            {t("typeScale.previewCaption")}
          </p>
        </div>
      </div>
    </figure>
  );
}

interface ScaleTableProps {
  tokens: TypeScaleToken[];
  settings: TypeScaleSettings;
}

function ScaleTable({ tokens, settings }: ScaleTableProps) {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="type-scale-table-title"
      className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-3.5">
        <h2
          id="type-scale-table-title"
          className="text-[13px] font-medium tracking-tight"
        >
          {t("typeScale.scaleTitle")}
        </h2>
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          {t("typeScale.scaleMeta")}
        </span>
      </div>

      <ul className="divide-y divide-border/60">
        {tokens.map((token) => {
          const sampleSize = Math.min(token.maxPx, 50);
          return (
            <li
              key={token.key}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3.5 sm:grid-cols-[160px_minmax(0,1fr)_auto]"
            >
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium text-foreground">
                  {t(token.labelKey)}
                </p>
                <p className="mt-0.5 font-mono text-[9px] text-muted-foreground">
                  --text-{token.key}
                </p>
              </div>
              <span
                className="hidden truncate font-medium tracking-[-0.06em] text-foreground sm:block"
                style={{
                  fontSize: `${sampleSize}px`,
                  lineHeight: token.lineHeight,
                }}
                aria-hidden="true"
              >
                Aa
              </span>
              <div className="flex items-center gap-4 text-right">
                <span className="font-mono text-[10px] tabular-nums text-foreground">
                  {tokenValue(token, settings)}
                </span>
                <span className="w-14 font-mono text-[9px] tabular-nums text-muted-foreground">
                  {formatNumber(token.lineHeight)} lh
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type CodeFormat = "css" | "tailwind";

interface CodePanelProps {
  tokens: TypeScaleToken[];
  settings: TypeScaleSettings;
}

function CodePanel({ tokens, settings }: CodePanelProps) {
  const { t } = useTranslation();
  const [format, setFormat] = React.useState<CodeFormat>("css");
  const [justCopied, setJustCopied] = React.useState(false);
  const copyIconRef = React.useRef<CopyIconHandle>(null);
  const timeoutRef = React.useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const codeByFormat = {
    css: generateTypeScaleCss(tokens, settings),
    tailwind: generateTypeScaleTailwind(tokens),
  };
  const code = codeByFormat[format];
  const formatLabel =
    format === "css" ? t("typeScale.css") : t("typeScale.tailwind");

  React.useEffect(
    () => () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  const copyCode = async () => {
    const copied = await copyToClipboard(code);
    if (!copied) {
      toast.error(t("typeScale.copyFailed"));
      return;
    }

    setJustCopied(true);
    toast.success(t("typeScale.codeCopied"));
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setJustCopied(false), 2000);
  };

  return (
    <section
      aria-labelledby="type-scale-code-title"
      className="overflow-hidden rounded-2xl border border-[#3a2a35] bg-[#211820] text-[#f4ede7] shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <h2
            id="type-scale-code-title"
            className="hidden text-[11px] font-medium tracking-tight text-white/70 sm:block"
          >
            {t("typeScale.codeTitle")}
          </h2>
          <div
            role="group"
            aria-label={t("typeScale.codeTitle")}
            className="inline-flex h-8 items-center gap-0.5 rounded-md bg-white/[0.045] p-0.5"
          >
            {(
              [
                ["css", t("typeScale.css")],
                ["tailwind", t("typeScale.tailwind")],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={format === value}
                onClick={() => setFormat(value)}
                className={cn(
                  "h-7 rounded px-2.5 text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50",
                  format === value
                    ? "bg-white/10 font-medium text-white"
                    : "text-white/60 hover:text-white/90",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void copyCode()}
          onMouseEnter={() => {
            if (!shouldReduceMotion) copyIconRef.current?.startAnimation();
          }}
          onMouseLeave={() => copyIconRef.current?.stopAnimation()}
          onFocus={() => {
            if (!shouldReduceMotion) copyIconRef.current?.startAnimation();
          }}
          onBlur={() => copyIconRef.current?.stopAnimation()}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/[0.12] px-2.5 text-[10px] font-medium text-white/80 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#211820]"
        >
          {justCopied ? (
            <Check className="size-3.5" aria-hidden="true" />
          ) : (
            <CopyIcon
              ref={copyIconRef}
              size={14}
              aria-hidden="true"
              animateOnHover={!shouldReduceMotion}
            />
          )}
          {justCopied ? t("typeScale.copied") : t("typeScale.copy")}
        </button>
      </div>

      <pre
        tabIndex={0}
        aria-label={t("typeScale.codeLabel", { format: formatLabel })}
        className="max-h-[390px] overflow-auto px-4 py-4 font-mono text-[11.5px] leading-[1.8] text-[#e8dce7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40 sm:px-5 sm:text-[12px]"
      >
        <code>{code}</code>
      </pre>

      <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2.5 font-mono text-[9px] uppercase tracking-wider text-white/65">
        <span>
          {t("typeScale.css")} · {t("typeScale.tailwind")}
        </span>
        <span>{settings.fluid ? "clamp()" : "fixed"}</span>
      </div>
    </section>
  );
}

interface TypeScaleWorkspaceProps {
  settings: TypeScaleSettings;
  updateSettings: (patch: Partial<TypeScaleSettings>) => void;
  resetSettings: () => void;
}

export function TypeScaleWorkspace({
  settings,
  updateSettings,
  resetSettings,
}: TypeScaleWorkspaceProps) {
  const { t } = useTranslation();
  const tokens = React.useMemo(() => generateTypeScale(settings), [settings]);
  const activeRatio = RATIO_OPTIONS.find(
    (option) => Math.abs(option.value - settings.ratio) < 0.0001,
  );

  return (
    <>
      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <TypePreview tokens={tokens} settings={settings} />
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="no-scrollbar lg:sticky lg:top-[84px] lg:max-h-[calc(100dvh-102px)] lg:overflow-y-auto lg:overscroll-contain lg:pb-1">
              <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
                <section className="border-b border-border/70 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[13px] font-medium tracking-tight">
                      {t("typeScale.settings")}
                    </h2>
                    <button
                      type="button"
                      onClick={resetSettings}
                      className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <RotateCcw className="size-3" aria-hidden="true" />
                      {t("typeScale.reset")}
                    </button>
                  </div>

                  <div className="mt-4">
                    {settings.fluid ? (
                      <div className="grid grid-cols-2 gap-4">
                        <RangeField
                          label={t("typeScale.minBase")}
                          value={settings.minBase}
                          min={TYPE_SCALE_LIMITS.minBase[0]}
                          max={TYPE_SCALE_LIMITS.minBase[1]}
                          display={t("typeScale.baseValue", {
                            value: settings.minBase,
                          })}
                          onChange={(value) =>
                            updateSettings({ minBase: value })
                          }
                        />
                        <RangeField
                          label={t("typeScale.maxBase")}
                          value={settings.maxBase}
                          min={Math.max(
                            TYPE_SCALE_LIMITS.maxBase[0],
                            settings.minBase + 1,
                          )}
                          max={TYPE_SCALE_LIMITS.maxBase[1]}
                          display={t("typeScale.baseValue", {
                            value: settings.maxBase,
                          })}
                          onChange={(value) =>
                            updateSettings({ maxBase: value })
                          }
                        />
                      </div>
                    ) : (
                      <RangeField
                        label={t("typeScale.baseSize")}
                        value={settings.baseSize}
                        min={TYPE_SCALE_LIMITS.baseSize[0]}
                        max={TYPE_SCALE_LIMITS.baseSize[1]}
                        display={t("typeScale.baseValue", {
                          value: settings.baseSize,
                        })}
                        onChange={(value) =>
                          updateSettings({ baseSize: value })
                        }
                      />
                    )}
                  </div>

                  <div className="mt-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <Label>{t("typeScale.ratio")}</Label>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        ×{settings.ratio}
                        {activeRatio ? ` · ${t(activeRatio.labelKey)}` : ""}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                      {RATIO_OPTIONS.map((option) => {
                        const active =
                          Math.abs(option.value - settings.ratio) < 0.0001;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              updateSettings({ ratio: option.value })
                            }
                            className={cn(
                              "rounded-md border px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                              active
                                ? "border-fig/30 bg-fig/[0.06] text-foreground"
                                : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                            )}
                          >
                            <span className="block font-mono text-[10px] tabular-nums">
                              {option.value}
                            </span>
                            <span className="mt-0.5 block truncate text-[9px]">
                              {t(option.labelKey)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5">
                    <RangeField
                      label={t("typeScale.lineHeight")}
                      value={settings.bodyLineHeight}
                      min={TYPE_SCALE_LIMITS.lineHeight[0]}
                      max={TYPE_SCALE_LIMITS.lineHeight[1]}
                      step={0.05}
                      display={formatNumber(settings.bodyLineHeight)}
                      onChange={(value) =>
                        updateSettings({ bodyLineHeight: value })
                      }
                    />
                  </div>
                </section>

                <section className="border-b border-border/70 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <Label htmlFor="type-fluid" className="cursor-pointer">
                        {t("typeScale.fluid")}
                      </Label>
                      <p className="mt-1 text-[10.5px] leading-4 text-muted-foreground">
                        {t("typeScale.fluidHint")}
                      </p>
                    </div>
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                        {settings.fluid
                          ? t("typeScale.fluidOn")
                          : t("typeScale.fluidOff")}
                      </span>
                      <Switch
                        id="type-fluid"
                        checked={settings.fluid}
                        onCheckedChange={(checked) =>
                          updateSettings({ fluid: checked })
                        }
                      />
                    </span>
                  </div>

                  {settings.fluid ? (
                    <div className="mt-5 border-t border-border/60 pt-4">
                      <p className="mb-3 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                        {t("typeScale.viewportRange")}
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <RangeField
                          label={t("typeScale.minViewport")}
                          value={settings.minViewport}
                          min={TYPE_SCALE_LIMITS.minViewport[0]}
                          max={TYPE_SCALE_LIMITS.minViewport[1]}
                          step={10}
                          display={t("typeScale.baseValue", {
                            value: settings.minViewport,
                          })}
                          onChange={(value) =>
                            updateSettings({ minViewport: value })
                          }
                        />
                        <RangeField
                          label={t("typeScale.maxViewport")}
                          value={settings.maxViewport}
                          min={Math.max(
                            TYPE_SCALE_LIMITS.maxViewport[0],
                            settings.minViewport + 10,
                          )}
                          max={TYPE_SCALE_LIMITS.maxViewport[1]}
                          step={10}
                          display={t("typeScale.baseValue", {
                            value: settings.maxViewport,
                          })}
                          onChange={(value) =>
                            updateSettings({ maxViewport: value })
                          }
                        />
                      </div>
                    </div>
                  ) : null}
                </section>

                <section className="p-4 sm:p-5">
                  <p className="text-[10px] leading-5 text-muted-foreground">
                    {settings.fluid
                      ? t("typeScale.fluidHint")
                      : t("typeScale.baseSizeHint")}
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t("typeScale.urlSynced")}
                  </p>
                </section>
              </div>
            </div>
          </aside>

          <div className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-2">
            <ScaleTable tokens={tokens} settings={settings} />
            <CodePanel tokens={tokens} settings={settings} />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("typeScale.urlSynced")}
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
            <p className="eyebrow">{t("typeScale.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Typography
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("typeScale.tipsTitle")}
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
                    {t(`typeScale.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`typeScale.${textKey}`)}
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
