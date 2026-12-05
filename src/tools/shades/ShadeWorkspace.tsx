import * as React from "react";
import { Copy, Shuffle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CodePanel } from "@/components/code-panel";
import { getContrastResult, normalizeHex } from "@/lib/color";
import { copyToClipboard } from "@/lib/utils";
import {
  generateShades,
  generateShadesCss,
  generateShadesJson,
  generateShadesTailwind,
  parseShades,
  serializeShades,
} from "@/tools/shades/shade-data";

function swatchTextColor(hex: string): { color: string; ratio: number } {
  const white = getContrastResult("#FFFFFF", hex).ratio;
  const black = getContrastResult("#111111", hex).ratio;
  return white >= black
    ? { color: "#FFFFFF", ratio: white }
    : { color: "#111111", ratio: black };
}

export function ShadeWorkspace() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [base, setBase] = React.useState(() => parseShades(searchParams));
  const [hexDraft, setHexDraft] = React.useState(base);
  const lastSerializedRef = React.useRef(serializeShades(base));

  const shades = React.useMemo(() => generateShades(base), [base]);
  const invalidHex = normalizeHex(hexDraft) === null;

  React.useEffect(() => {
    setHexDraft(base);
  }, [base]);

  React.useEffect(() => {
    const serialized = serializeShades(base);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(new URLSearchParams(serialized), { replace: true });
      lastSerializedRef.current = serialized;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [base, setSearchParams]);

  const updateBase = (value: string) => {
    const normalized = normalizeHex(value);
    if (normalized) {
      setBase(normalized);
      setHexDraft(normalized);
    }
  };

  const copyColor = async (hex: string) => {
    const copied = await copyToClipboard(hex);
    if (copied) {
      toast.success(`${t("shades.copied")}: ${hex}`);
    } else {
      toast.error(t("shades.copyFailed"));
    }
  };

  const copyAll = async () => {
    const copied = await copyToClipboard(
      shades.map((shade) => shade.hex).join(", "),
    );
    if (copied) {
      toast.success(t("shades.allCopied"));
    } else {
      toast.error(t("shades.copyFailed"));
    }
  };

  const randomize = () => {
    const value = Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, "0")
      .toUpperCase();
    updateBase(`#${value}`);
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
                    {t("shades.preview")}
                  </h2>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t("shades.previewMeta")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void copyAll()}
                  className="inline-flex items-center gap-1.5 self-start rounded-md border border-border/80 px-2.5 py-1.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:self-auto"
                >
                  <Copy className="size-3" aria-hidden="true" />
                  {t("shades.copyAll")}
                </button>
              </figcaption>

              <div className="p-4 sm:p-5">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {shades.map((shade) => {
                    const text = swatchTextColor(shade.hex);
                    return (
                      <button
                        key={shade.label}
                        type="button"
                        onClick={() => void copyColor(shade.hex)}
                        className="group relative flex min-h-[160px] flex-col justify-between overflow-hidden rounded-xl border border-black/10 p-3.5 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none"
                        style={{
                          backgroundColor: shade.hex,
                          color: text.color,
                        }}
                      >
                        <span className="sr-only">
                          {t("shades.copyHex", { hex: shade.hex })}:{" "}
                        </span>
                        <span className="font-mono text-[10px] font-medium tracking-wider">
                          {shade.label}
                        </span>
                        <span className="block">
                          <span className="block font-mono text-[12px] font-medium">
                            {shade.hex}
                          </span>
                          <span className="mt-1 block font-mono text-[9px]">
                            {t("shades.contrast")} {text.ratio.toFixed(2)}:1
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </figure>
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <h2 className="text-[13px] font-medium tracking-tight">
                  {t("shades.baseColor")}
                </h2>

                <div className="mt-4 flex items-end gap-2">
                  <label
                    className="relative size-11 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border/80 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card"
                    style={{ backgroundColor: base }}
                  >
                    <input
                      type="color"
                      value={normalizeHex(base) ?? "#000000"}
                      onChange={(event) => updateBase(event.target.value)}
                      aria-label={t("shades.baseColor")}
                      className="absolute inset-0 size-full cursor-pointer opacity-0"
                    />
                  </label>
                  <div className="min-w-0 flex-1">
                    <Label htmlFor="shade-hex">{t("shades.hex")}</Label>
                    <Input
                      id="shade-hex"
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
                        invalidHex ? "shade-hex-error" : undefined
                      }
                      spellCheck={false}
                      autoComplete="off"
                      className="mt-1 h-9 font-mono text-[11px] uppercase"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={randomize}
                    aria-label={t("shades.random")}
                    title={t("shades.random")}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border/80 text-muted-foreground transition-colors hover:border-fig/25 hover:bg-accent/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <Shuffle className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                {invalidHex ? (
                  <p
                    id="shade-hex-error"
                    className="mt-2 text-[10px] text-destructive"
                  >
                    {t("shades.invalidHex")}
                  </p>
                ) : null}

                <p className="mt-4 rounded-lg border border-border/70 bg-background/40 px-3 py-2.5 text-[10px] leading-4 text-muted-foreground">
                  {t("shades.scaleNote")}
                </p>
              </section>

              <section className="p-4 sm:p-5">
                <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {t("shades.urlSynced")}
                </p>
              </section>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel
              title={t("shades.codeTitle")}
              formats={[
                {
                  id: "css",
                  label: t("shades.css"),
                  code: generateShadesCss(shades),
                  note: "--brand-*",
                },
                {
                  id: "tailwind",
                  label: t("shades.tailwind"),
                  code: generateShadesTailwind(shades),
                  note: "colors.brand",
                },
                {
                  id: "json",
                  label: t("shades.json"),
                  code: generateShadesJson(shades),
                  note: "JSON",
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("shades.urlSynced")}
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
            <p className="eyebrow">{t("shades.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Color
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("shades.tipsTitle")}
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
                    {t(`shades.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`shades.${textKey}`)}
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
