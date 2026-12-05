import * as React from "react";
import type { CopyIconHandle } from "lucide-animated";
import { CopyIcon } from "lucide-animated";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Contrast,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { getCategory, getTool, localize } from "@/config/tools.config";
import { usePageMeta } from "@/hooks/use-page-meta";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getContrastResult,
  normalizeHex,
  suggestTextColors,
  type ContrastLevel,
  type TextColorSuggestion,
} from "@/lib/color";
import { cn, copyToClipboard } from "@/lib/utils";

const DEFAULT_FOREGROUND = "#6E5A66";
const DEFAULT_BACKGROUND = "#F1E8DE";

const levelStyles: Record<
  ContrastLevel,
  {
    badge: string;
    bar: string;
    icon: typeof CheckCircle2;
  }
> = {
  aaa: {
    badge:
      "border-emerald-700/20 bg-emerald-700/[0.08] text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
    bar: "bg-emerald-700 dark:bg-emerald-400",
    icon: CheckCircle2,
  },
  aa: {
    badge:
      "border-emerald-700/20 bg-emerald-700/[0.08] text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
    bar: "bg-emerald-700 dark:bg-emerald-400",
    icon: CheckCircle2,
  },
  medium: {
    badge:
      "border-amber-700/20 bg-amber-500/10 text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300",
    bar: "bg-amber-500",
    icon: AlertTriangle,
  },
  low: {
    badge:
      "border-rose-700/20 bg-rose-600/[0.07] text-rose-800 dark:border-rose-400/25 dark:bg-rose-400/10 dark:text-rose-300",
    bar: "bg-rose-600 dark:bg-rose-400",
    icon: XCircle,
  },
};

function readHexParam(value: string | null, fallback: string): string {
  return value ? (normalizeHex(value) ?? fallback) : fallback;
}

function urlValue(hex: string): string {
  return hex.replace("#", "").toLowerCase();
}

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorField({ id, label, value, onChange }: ColorFieldProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = React.useState(value);
  const [invalid, setInvalid] = React.useState(false);
  const errorId = React.useId();

  React.useEffect(() => {
    setDraft(value);
    setInvalid(false);
  }, [value]);

  const commitDraft = () => {
    const normalized = normalizeHex(draft);
    if (normalized) {
      setDraft(normalized);
      setInvalid(false);
      onChange(normalized);
    } else {
      setInvalid(true);
    }
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <Label htmlFor={`${id}-hex`}>{label}</Label>
        <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
          {value}
        </span>
      </div>
      <div className="flex items-start gap-2.5">
        <label
          className="relative mt-0.5 size-11 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border/80 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card"
          style={{ backgroundColor: value }}
        >
          <input
            type="color"
            value={value}
            onChange={(event) => {
              const color = event.target.value.toUpperCase();
              setDraft(color);
              setInvalid(false);
              onChange(color);
            }}
            aria-label={`${label}: ${t("contrast.pickColor")}`}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
        <div className="min-w-0 flex-1">
          <Input
            id={`${id}-hex`}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setInvalid(false);
            }}
            onBlur={commitDraft}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitDraft();
              }
              if (event.key === "Escape") {
                setDraft(value);
                setInvalid(false);
                event.currentTarget.blur();
              }
            }}
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={invalid}
            aria-describedby={invalid ? errorId : undefined}
            className="h-11 font-mono text-[12px] uppercase tabular-nums"
          />
          {invalid ? (
            <p id={errorId} className="mt-1.5 text-[10.5px] text-destructive">
              {t("contrast.invalidHex")}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface ContrastPreviewProps {
  foreground: string;
  background: string;
  onCopyPair: () => void;
}

function ContrastPreview({
  foreground,
  background,
  onCopyPair,
}: ContrastPreviewProps) {
  const { t } = useTranslation();

  return (
    <figure
      aria-label={t("contrast.previewAria")}
      className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card"
    >
      <figcaption className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
          </span>
          <h2 className="text-[13px] font-medium tracking-tight">
            {t("contrast.preview")}
          </h2>
          <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            {t("contrast.previewMeta")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wide text-muted-foreground">
            <span
              className="size-2 rounded-full ring-1 ring-black/10"
              style={{ backgroundColor: foreground }}
              aria-hidden="true"
            />
            {foreground}
          </span>
          <span className="text-[9px] text-muted-foreground" aria-hidden="true">
            /
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wide text-muted-foreground">
            <span
              className="size-2 rounded-full ring-1 ring-black/10"
              style={{ backgroundColor: background }}
              aria-hidden="true"
            />
            {background}
          </span>
          <button
            type="button"
            onClick={onCopyPair}
            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            aria-label={t("contrast.copyPair")}
            title={t("contrast.copyPair")}
          >
            <CopyIcon size={14} aria-hidden="true" animateOnHover={false} />
          </button>
        </div>
      </figcaption>

      <div
        className="relative flex min-h-[400px] items-center justify-center overflow-hidden px-6 py-12 sm:min-h-[460px] sm:px-10"
        style={{ backgroundColor: background }}
      >
        <div className="w-full max-w-[560px]" style={{ color: foreground }}>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em]">
            contrast / sample
          </p>
          <h3 className="mt-5 max-w-[17ch] text-balance text-[clamp(1.8rem,3.6vw,2.7rem)] font-medium leading-[1.04] tracking-tight">
            {t("contrast.previewHeading")}
          </h3>
          <p className="mt-5 max-w-[48ch] text-[14px] leading-7">
            {t("contrast.previewParagraph")}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-2">
            <span
              className="rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider"
              style={{ borderColor: foreground }}
            >
              Aa · 15 px
            </span>
            <span
              className="rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider"
              style={{ borderColor: foreground }}
            >
              Aa · 24 px
            </span>
          </div>
        </div>
      </div>
    </figure>
  );
}

interface ContrastChecksProps {
  level: ContrastLevel;
  result: ReturnType<typeof getContrastResult>;
}

function ContrastChecks({ level, result }: ContrastChecksProps) {
  const { t } = useTranslation();
  const checks = [
    {
      group: t("contrast.normalText"),
      items: [
        { name: t("contrast.aa"), threshold: "4.5:1", passes: result.normalAA },
        { name: t("contrast.aaa"), threshold: "7:1", passes: result.normalAAA },
      ],
    },
    {
      group: t("contrast.largeText"),
      items: [
        { name: t("contrast.aa"), threshold: "3:1", passes: result.largeAA },
        {
          name: t("contrast.aaa"),
          threshold: "4.5:1",
          passes: result.largeAAA,
        },
      ],
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[13px] font-medium tracking-tight">
          {t("contrast.checks")}
        </h2>
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          WCAG 2.2
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2">
        {checks.map((check) => (
          <div
            key={check.group}
            className="rounded-lg border border-border/75 bg-background/40 p-3"
          >
            <p className="text-[11px] font-medium text-foreground">
              {check.group}
            </p>
            <ul className="mt-2.5 space-y-2">
              {check.items.map((item) => {
                const Icon = item.passes ? Check : X;
                return (
                  <li
                    key={item.name}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                      {item.name}
                      <span className="text-[9px]">{item.threshold}</span>
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wide",
                        item.passes
                          ? "text-emerald-800 dark:text-emerald-300"
                          : "text-rose-800 dark:text-rose-300",
                      )}
                    >
                      <Icon className="size-3" aria-hidden="true" />
                      <span className="sr-only">
                        {item.passes ? t("contrast.pass") : t("contrast.fail")}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[10px] leading-4 text-muted-foreground">
        {t("contrast.largeDefinition")}
      </p>
      {level === "medium" || level === "low" ? (
        <p className="mt-2.5 text-[10px] leading-4 text-muted-foreground">
          {t("contrast.uiNote")}
        </p>
      ) : null}
    </div>
  );
}

interface SuggestionListProps {
  suggestions: TextColorSuggestion[];
  onApply: (hex: string) => void;
}

function SuggestionList({ suggestions, onApply }: SuggestionListProps) {
  const { t } = useTranslation();

  if (suggestions.length === 0) {
    return (
      <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
        {t("contrast.noSuggestions")}
      </p>
    );
  }

  return (
    <div className="mt-4 grid gap-2">
      {suggestions.map((suggestion) => (
        <button
          key={`${suggestion.target}-${suggestion.hex}`}
          type="button"
          data-suggestion="true"
          onClick={() => onApply(suggestion.hex)}
          className="group flex items-center gap-3 rounded-lg border border-border/80 bg-background/50 px-3 py-2.5 text-left transition-colors hover:border-fig/25 hover:bg-accent/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <span className="sr-only">
            {t("contrast.applySuggestionAction")}:
          </span>
          <span
            className="grid size-8 shrink-0 place-items-center rounded-md ring-1 ring-black/10"
            style={{ backgroundColor: suggestion.hex }}
            aria-hidden="true"
          >
            <span className="font-mono text-[9px] font-medium text-white mix-blend-difference">
              Aa
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-[11px] text-foreground">
              {suggestion.hex}
            </span>
            <span className="mt-0.5 block text-[10px] text-muted-foreground">
              {suggestion.direction === "lighter"
                ? t("contrast.suggestionLighter")
                : t("contrast.suggestionDarker")}
            </span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className="rounded border border-border/80 px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
              {suggestion.target}
            </span>
            <span className="font-mono text-[9px] tabular-nums text-muted-foreground">
              {suggestion.ratio}:1
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}

export function ContrastChecker() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const tool = getTool("contrast");
  const category = tool ? getCategory(tool.categoryId) : undefined;
  const [foreground, setForeground] = React.useState(() =>
    readHexParam(searchParams.get("fg"), DEFAULT_FOREGROUND),
  );
  const [background, setBackground] = React.useState(() =>
    readHexParam(searchParams.get("bg"), DEFAULT_BACKGROUND),
  );
  const copyIconRef = React.useRef<CopyIconHandle>(null);
  const shouldReduceMotion = useReducedMotion();
  const lastPairRef = React.useRef(`${foreground}/${background}`);

  usePageMeta({
    title: `susa~ — ${t("contrast.metaTitle")}`,
    description: t("contrast.metaDescription"),
  });

  const result = React.useMemo(
    () => getContrastResult(foreground, background),
    [background, foreground],
  );
  const suggestions = React.useMemo(
    () => suggestTextColors(foreground, background),
    [background, foreground],
  );
  const LevelIcon = levelStyles[result.level].icon;

  React.useEffect(() => {
    const pair = `${foreground}/${background}`;
    if (pair === lastPairRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          next.set("fg", urlValue(foreground));
          next.set("bg", urlValue(background));
          return next;
        },
        { replace: true },
      );
      lastPairRef.current = pair;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [background, foreground, setSearchParams]);

  const statusLabel = {
    aaa: t("contrast.statusAaa"),
    aa: t("contrast.statusAa"),
    medium: t("contrast.statusMedium"),
    low: t("contrast.statusLow"),
  }[result.level];

  const statusHint = {
    aaa: t("contrast.statusAaaHint"),
    aa: t("contrast.statusAaHint"),
    medium: t("contrast.statusMediumHint"),
    low: t("contrast.statusLowHint"),
  }[result.level];

  const applySuggestion = (hex: string) => {
    setForeground(hex);
    toast.success(t("contrast.suggestionApplied"));
  };

  const copyPair = async () => {
    const copied = await copyToClipboard(`${foreground} / ${background}`);
    if (copied) {
      toast.success(t("contrast.pairCopied"));
    } else {
      toast.error(t("contrast.copyFailed"));
    }
  };

  const copyShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("fg", urlValue(foreground));
    url.searchParams.set("bg", urlValue(background));
    const copied = await copyToClipboard(url.toString());
    if (copied) {
      toast.success(t("contrast.shareCopied"));
    } else {
      toast.error(t("contrast.copyFailed"));
    }
  };

  const resetColors = () => {
    setForeground(DEFAULT_FOREGROUND);
    setBackground(DEFAULT_BACKGROUND);
    toast.success(t("contrast.resetDone"));
  };

  if (!tool || !category) {
    return null;
  }

  const showSuggestions =
    result.level === "medium" ||
    result.level === "low" ||
    (result.normalAA && suggestions.length > 0);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div aria-hidden="true" className="hero-canvas absolute inset-0" />
        <div className="container-page relative pb-10 pt-8 sm:pb-12 sm:pt-10">
          <nav aria-label={t("common.breadcrumb")}>
            <ol className="flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
              <li>
                <Link
                  to="/"
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {t("common.home")}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3" />
              </li>
              <li>
                <Link
                  to={`/category/${category.id}`}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {localize(category.title, i18n.language)}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3" />
              </li>
              <li aria-current="page" className="text-foreground">
                {localize(tool.name, i18n.language)}
              </li>
            </ol>
          </nav>

          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  <Contrast
                    className="size-3 text-fig-soft"
                    aria-hidden="true"
                  />
                  {t("contrast.eyebrow")}
                </span>
                {tool.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="mt-5 text-balance text-[clamp(2.5rem,6vw,4.6rem)] font-medium leading-[0.95] tracking-tighter">
                {t("contrast.title")}
              </h1>
              <p className="mt-4 max-w-[60ch] text-pretty text-[14px] leading-7 text-muted-foreground sm:text-[15px]">
                {t("contrast.lede")}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              <span className="rounded-full border border-border/80 bg-card/60 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                {t("contrast.version")}
              </span>
              <button
                type="button"
                onClick={() => void copyShareLink()}
                onMouseEnter={() => {
                  if (!shouldReduceMotion)
                    copyIconRef.current?.startAnimation();
                }}
                onMouseLeave={() => copyIconRef.current?.stopAnimation()}
                onFocus={() => {
                  if (!shouldReduceMotion)
                    copyIconRef.current?.startAnimation();
                }}
                onBlur={() => copyIconRef.current?.stopAnimation()}
                className="group inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-[11px] font-medium transition-[border-color,background-color,transform] hover:-translate-y-0.5 hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <CopyIcon
                  ref={copyIconRef}
                  size={14}
                  aria-hidden="true"
                  animateOnHover={!shouldReduceMotion}
                  className="text-muted-foreground"
                />
                {t("contrast.share")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-5">
          <div className="min-w-0">
            <ContrastPreview
              foreground={foreground}
              background={background}
              onCopyPair={() => void copyPair()}
            />
          </div>

          <aside className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("contrast.colors")}
                  </h2>
                  <button
                    type="button"
                    onClick={resetColors}
                    className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    {t("contrast.reset")}
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  <ColorField
                    id="contrast-foreground"
                    label={t("contrast.foreground")}
                    value={foreground}
                    onChange={setForeground}
                  />

                  <div className="flex items-center gap-3">
                    <span
                      className="h-px flex-1 bg-border/70"
                      aria-hidden="true"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setForeground(background);
                        setBackground(foreground);
                      }}
                      aria-label={t("contrast.swapHint")}
                      title={t("contrast.swapHint")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/50 px-3 py-1.5 text-[10px] text-muted-foreground transition-colors hover:border-fig/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <ArrowLeftRight className="size-3" aria-hidden="true" />
                      {t("contrast.swap")}
                    </button>
                    <span
                      className="h-px flex-1 bg-border/70"
                      aria-hidden="true"
                    />
                  </div>

                  <ColorField
                    id="contrast-background"
                    label={t("contrast.background")}
                    value={background}
                    onChange={setBackground}
                  />
                </div>
              </section>

              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      {t("contrast.ratio")}
                    </p>
                    <p className="mt-1.5 flex items-baseline gap-1.5">
                      <span className="text-[46px] font-medium leading-none tracking-[-0.06em] tabular-nums">
                        {result.ratio.toFixed(2)}
                      </span>
                      <span className="font-mono text-[12px] text-muted-foreground">
                        : 1
                      </span>
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider",
                      levelStyles[result.level].badge,
                    )}
                  >
                    <LevelIcon className="size-3" aria-hidden="true" />
                    {statusLabel}
                  </span>
                </div>

                <div className="mt-4">
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full transition-[width] duration-300",
                        levelStyles[result.level].bar,
                      )}
                      style={{
                        width: `${Math.min((result.ratio / 21) * 100, 100)}%`,
                      }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between font-mono text-[9px] text-muted-foreground">
                    <span>1:1</span>
                    <span>4.5</span>
                    <span>7</span>
                    <span>21:1</span>
                  </div>
                </div>

                <p
                  className="mt-3 text-[11px] leading-5 text-muted-foreground"
                  aria-live="polite"
                >
                  {statusHint}
                </p>
              </section>

              <section className="border-b border-border/70 p-4 sm:p-5">
                <ContrastChecks level={result.level} result={result} />
              </section>

              <section className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[13px] font-medium tracking-tight">
                      {t("contrast.suggestionsTitle")}
                    </h2>
                    <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
                      {showSuggestions
                        ? result.normalAA
                          ? t("contrast.suggestionsIntroAaa")
                          : t("contrast.suggestionsIntro")
                        : t("contrast.noNeed")}
                    </p>
                  </div>
                  {showSuggestions ? (
                    <span className="rounded-full border border-border/80 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                      {result.normalAA ? "AAA" : "AA+"}
                    </span>
                  ) : null}
                </div>

                {showSuggestions ? (
                  <SuggestionList
                    suggestions={suggestions}
                    onApply={applySuggestion}
                  />
                ) : null}
              </section>
            </div>
          </aside>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("contrast.urlSynced")}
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
            <p className="eyebrow">{t("contrast.aboutLabel")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {t("contrast.atAGlance")}
            </p>
          </div>

          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("contrast.contentTitle")}
            </h2>
            <p className="prose-susa mt-5 max-w-[62ch]">
              {t("contrast.contentText")}
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-card">
                <h3 className="text-[15px] font-medium">
                  {t("contrast.aboutTitle")}
                </h3>
                <p className="mt-3 text-[12.5px] leading-6 text-muted-foreground">
                  {t("contrast.aboutText")}
                </p>
                <a
                  href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-5 inline-flex items-center gap-1.5 text-[11px] font-medium text-foreground"
                >
                  {t("contrast.source")}
                  <ArrowUpRight
                    className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-card">
                <h3 className="text-[15px] font-medium">
                  {t("contrast.thresholdsTitle")}
                </h3>
                <table className="mt-4 w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-border/70 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                      <th scope="col" className="pb-2 font-normal">
                        {t("contrast.thresholdText")}
                      </th>
                      <th scope="col" className="pb-2 text-right font-normal">
                        {t("contrast.aa")}
                      </th>
                      <th scope="col" className="pb-2 text-right font-normal">
                        {t("contrast.aaa")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-[12px]">
                    <tr className="border-b border-border/50">
                      <th scope="row" className="py-3 font-normal">
                        {t("contrast.normalText")}
                        <span className="block text-[10px] text-muted-foreground">
                          {t("contrast.normalExample")}
                        </span>
                      </th>
                      <td className="py-3 text-right font-mono text-[11px]">
                        4.5:1
                      </td>
                      <td className="py-3 text-right font-mono text-[11px]">
                        7:1
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="py-3 font-normal">
                        {t("contrast.largeText")}
                        <span className="block text-[10px] text-muted-foreground">
                          {t("contrast.largeExample")}
                        </span>
                      </th>
                      <td className="py-3 text-right font-mono text-[11px]">
                        3:1
                      </td>
                      <td className="py-3 text-right font-mono text-[11px]">
                        4.5:1
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p className="mt-4 border-t border-border/60 pt-3 text-[10px] leading-4 text-muted-foreground">
                  {t("contrast.uiNote")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
