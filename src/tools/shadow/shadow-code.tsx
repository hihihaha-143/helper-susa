import * as React from "react";
import type { CopyIconHandle } from "lucide-animated";
import { CopyIcon } from "lucide-animated";
import { Check } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  generateCss,
  generateTailwind,
  generateVariables,
  type ShadowLayer,
} from "@/tools/shadow/shadow-data";
import { copyToClipboard } from "@/lib/utils";

type CodeFormat = "css" | "tailwind" | "variables";

interface ShadowCodeProps {
  layers: ShadowLayer[];
}

export function ShadowCode({ layers }: ShadowCodeProps) {
  const { t } = useTranslation();
  const [format, setFormat] = React.useState<CodeFormat>("css");
  const [justCopied, setJustCopied] = React.useState(false);
  const copyIconRef = React.useRef<CopyIconHandle>(null);
  const timeoutRef = React.useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(
    () => () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  const codeByFormat: Record<CodeFormat, string> = {
    css: generateCss(layers),
    tailwind: generateTailwind(layers),
    variables: generateVariables(layers),
  };

  const code = codeByFormat[format];

  const copyCode = async () => {
    const copied = await copyToClipboard(code);
    if (copied) {
      setJustCopied(true);
      toast.success(t("shadow.codeCopied"));
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => setJustCopied(false), 2000);
    } else {
      toast.error(t("shadow.copyFailed"));
    }
  };

  const formatOptions = [
    { value: "css" as const, label: t("shadow.css") },
    { value: "tailwind" as const, label: t("shadow.tailwind") },
    { value: "variables" as const, label: t("shadow.variables") },
  ];
  const formatLabel =
    formatOptions.find((option) => option.value === format)?.label ?? "CSS";

  return (
    <section
      aria-labelledby="shadow-code-title"
      className="overflow-hidden rounded-2xl border border-[#3a2a35] bg-[#211820] text-[#f4ede7] shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <h2
            id="shadow-code-title"
            className="hidden text-[11px] font-medium tracking-tight text-white/70 sm:block"
          >
            {t("shadow.codeTitle")}
          </h2>
          <div
            role="group"
            aria-label={t("shadow.codeViews")}
            className="inline-flex h-8 items-center gap-0.5 rounded-md bg-white/[0.045] p-0.5"
          >
            {formatOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={format === option.value}
                onClick={() => setFormat(option.value)}
                className={
                  format === option.value
                    ? "h-7 rounded bg-white/10 px-2.5 text-[10px] font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                    : "h-7 rounded px-2.5 text-[10px] text-white/50 transition-colors hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                }
              >
                {option.label}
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
          {justCopied ? t("common.copied") : t("common.copy")}
        </button>
      </div>

      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-8 bg-gradient-to-b from-[#211820] to-transparent"
        />
        <pre
          tabIndex={0}
          aria-label={t("shadow.codeLabel", { format: formatLabel })}
          className="max-h-[430px] overflow-auto px-4 py-4 font-mono text-[11.5px] leading-[1.8] text-[#e8dce7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40 sm:px-5 sm:text-[12px]"
        >
          <code>{code}</code>
        </pre>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] px-4 py-2.5">
        <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-white/65">
          <span className="size-1 rounded-full bg-emerald-400/80" />
          {t("shadow.urlSynced")}
        </p>
        <p className="font-mono text-[9px] uppercase tracking-wider text-white/65">
          {t("shadow.layerCount", { count: layers.length })}
        </p>
      </div>
    </section>
  );
}
