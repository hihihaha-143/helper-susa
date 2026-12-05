import * as React from "react";
import type { CopyIconHandle } from "lucide-animated";
import { CopyIcon } from "lucide-animated";
import { Braces, ChevronRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { getTool, localize } from "@/config/tools.config";
import { usePageMeta } from "@/hooks/use-page-meta";
import {
  createDefaultTokens,
  parseTokens,
  serializeTokens,
  type DesignToken,
} from "@/tools/css-variables/css-variables-data";
import { copyToClipboard } from "@/lib/utils";

const CssVariablesWorkspace = React.lazy(() =>
  import("@/tools/css-variables/CssVariablesWorkspace").then((module) => ({
    default: module.CssVariablesWorkspace,
  })),
);

function CssVariablesFallback() {
  const { t } = useTranslation();

  return (
    <section
      className="container-page py-6 sm:py-8"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div
        aria-hidden="true"
        className="grid animate-pulse grid-cols-1 gap-4 motion-reduce:animate-none lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-5"
      >
        <div className="min-h-[500px] overflow-hidden rounded-2xl border border-border/80 bg-card shadow-card">
          <div className="space-y-3 border-b border-border/70 px-5 py-4">
            <div className="h-2.5 w-32 rounded-full bg-muted-foreground/15" />
            <div className="h-2 w-24 rounded-full bg-muted-foreground/10" />
          </div>
          <div className="mx-6 my-10 h-72 max-w-md rounded-2xl bg-muted/50" />
        </div>
        <div className="min-h-[620px] rounded-2xl border border-border/80 bg-card p-5 shadow-card">
          <div className="h-3 w-24 rounded-full bg-muted-foreground/20" />
          <div className="mt-6 space-y-3">
            {Array.from({ length: 9 }).map((_, index) => (
              <div
                key={index}
                className="h-14 rounded-lg border border-border/60 bg-muted/40"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CssVariablesGenerator() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const tool = getTool("css-variables");
  const [tokens, setTokens] = React.useState<DesignToken[]>(
    () => parseTokens(searchParams.get("tokens")) ?? createDefaultTokens(),
  );
  const copyIconRef = React.useRef<CopyIconHandle>(null);
  const lastSerializedRef = React.useRef(serializeTokens(tokens));
  const shouldReduceMotion = useReducedMotion();

  usePageMeta({
    title: `susa~ — ${t("cssVars.metaTitle")}`,
    description: t("cssVars.metaDescription"),
  });

  React.useEffect(() => {
    const serialized = serializeTokens(tokens);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          next.set("tokens", serialized);
          return next;
        },
        { replace: true },
      );
      lastSerializedRef.current = serialized;
    }, 300);

    return () => window.clearTimeout(timer);
  }, [setSearchParams, tokens]);

  const resetTokens = () => {
    setTokens(createDefaultTokens());
    toast.success(t("cssVars.resetDone"));
  };

  const copyShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("tokens", serializeTokens(tokens));
    const copied = await copyToClipboard(url.toString());
    if (copied) {
      toast.success(t("cssVars.shareCopied"));
    } else {
      toast.error(t("cssVars.copyFailed"));
    }
  };

  if (!tool) {
    return null;
  }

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
              <li aria-current="page" className="text-foreground">
                {localize(tool.name, i18n.language)}
              </li>
            </ol>
          </nav>

          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  <Braces className="size-3 text-fig-soft" aria-hidden="true" />
                  {t("cssVars.eyebrow")}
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
                {t("cssVars.title")}
              </h1>
              <p className="mt-4 max-w-[60ch] text-pretty text-[14px] leading-7 text-muted-foreground sm:text-[15px]">
                {t("cssVars.lede")}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              <span className="rounded-full border border-border/80 bg-card/60 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                {t("cssVars.version")}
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
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-[11px] font-medium transition-[border-color,background-color,transform] hover:-translate-y-0.5 hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <CopyIcon
                  ref={copyIconRef}
                  size={14}
                  aria-hidden="true"
                  animateOnHover={!shouldReduceMotion}
                  className="text-muted-foreground"
                />
                {t("cssVars.share")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <React.Suspense fallback={<CssVariablesFallback />}>
        <CssVariablesWorkspace
          tokens={tokens}
          setTokens={setTokens}
          resetTokens={resetTokens}
        />
      </React.Suspense>
    </>
  );
}
