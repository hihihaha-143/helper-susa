import * as React from "react";
import type { CopyIconHandle } from "lucide-animated";
import { CopyIcon } from "lucide-animated";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { getTool, localize, type ToolId } from "@/config/tools.config";
import { copyToClipboard } from "@/lib/utils";

interface ToolHeaderProps {
  toolId: ToolId;
  eyebrow: string;
  title: string;
  lede: string;
  icon: LucideIcon;
  version?: string;
}

export function ToolHeader({
  toolId,
  eyebrow,
  title,
  lede,
  icon: Icon,
  version = "v1.0",
}: ToolHeaderProps) {
  const { t, i18n } = useTranslation();
  const tool = getTool(toolId);
  const copyIconRef = React.useRef<CopyIconHandle>(null);
  const shouldReduceMotion = useReducedMotion();

  if (!tool) {
    return null;
  }

  const copyLink = async () => {
    const copied = await copyToClipboard(window.location.href);
    if (copied) {
      toast.success(t("common.linkCopied"));
    } else {
      toast.error(t("common.copyFailed"));
    }
  };

  return (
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
                <Icon className="size-3 text-fig-soft" aria-hidden="true" />
                {eyebrow}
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
              {title}
            </h1>
            <p className="mt-4 max-w-[60ch] text-pretty text-[14px] leading-7 text-muted-foreground sm:text-[15px]">
              {lede}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <span className="rounded-full border border-border/80 bg-card/60 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              {version}
            </span>
            <button
              type="button"
              onClick={() => void copyLink()}
              onMouseEnter={() => {
                if (!shouldReduceMotion) copyIconRef.current?.startAnimation();
              }}
              onMouseLeave={() => copyIconRef.current?.stopAnimation()}
              onFocus={() => {
                if (!shouldReduceMotion) copyIconRef.current?.startAnimation();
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
              {t("common.share")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
