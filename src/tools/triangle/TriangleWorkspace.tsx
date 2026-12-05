import * as React from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CodePanel } from "@/components/code-panel";
import { normalizeHex } from "@/lib/color";
import { cn } from "@/lib/utils";
import {
  DEFAULT_TRIANGLE,
  TRIANGLE_DIRECTIONS,
  TRIANGLE_LIMITS,
  clampTriangle,
  generateTriangleCss,
  generateTriangleJss,
  generateTriangleScss,
  parseTriangle,
  serializeTriangle,
  triangleStyle,
  type TriangleDirection,
  type TriangleSettings,
} from "@/tools/triangle/triangle-data";

const DIRECTION_ICONS = {
  up: ArrowUp,
  right: ArrowRight,
  down: ArrowDown,
  left: ArrowLeft,
} as const;

const DIRECTION_KEYS: Record<TriangleDirection, string> = {
  up: "triangle.up",
  right: "triangle.right",
  down: "triangle.down",
  left: "triangle.left",
};

interface RangeControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}

function RangeControl({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: RangeControlProps) {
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

export function TriangleWorkspace() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [settings, setSettings] = React.useState<TriangleSettings>(() =>
    parseTriangle(searchParams),
  );
  const [hexDraft, setHexDraft] = React.useState(settings.color);
  const lastSerializedRef = React.useRef(serializeTriangle(settings));

  React.useEffect(() => {
    setHexDraft(settings.color);
  }, [settings.color]);

  React.useEffect(() => {
    const serialized = serializeTriangle(settings);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(new URLSearchParams(serialized), { replace: true });
      lastSerializedRef.current = serialized;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [setSearchParams, settings]);

  const updateSettings = (patch: Partial<TriangleSettings>) => {
    setSettings((current) => clampTriangle({ ...current, ...patch }));
  };

  const reset = () => {
    setSettings(DEFAULT_TRIANGLE);
    toast.success(t("triangle.resetDone"));
  };

  const invalidColor = normalizeHex(hexDraft) === null;

  const commitColor = (value: string) => {
    setHexDraft(value);
    const normalized = normalizeHex(value);
    if (normalized) {
      updateSettings({ color: normalized });
    }
  };

  const previewStyle = triangleStyle(settings);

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
                    {t("triangle.preview")}
                  </h2>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t("triangle.previewMeta")}
                  </span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {settings.width} × {settings.height} · {settings.rotation}°
                </span>
              </figcaption>

              <div className="preview-surface-light flex min-h-[440px] items-center justify-center overflow-hidden p-6 sm:p-8">
                <div
                  role="img"
                  aria-label={t("triangle.previewAria")}
                  className="flex flex-col items-center"
                >
                  <div
                    aria-hidden="true"
                    style={previewStyle}
                    className="shrink-0"
                  />
                  <p className="mt-8 font-mono text-[9px] uppercase tracking-wider text-[#3B1F3A]/75">
                    {t(DIRECTION_KEYS[settings.direction])} ·{" "}
                    {t("triangle.pxValue", {
                      value: settings.width,
                    })}{" "}
                    ×{" "}
                    {t("triangle.pxValue", {
                      value: settings.height,
                    })}
                  </p>
                </div>
              </div>
            </figure>
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("triangle.settings")}
                  </h2>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    {t("triangle.reset")}
                  </button>
                </div>

                <div className="mt-4">
                  <Label>{t("triangle.direction")}</Label>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {TRIANGLE_DIRECTIONS.map((direction) => {
                      const Icon = DIRECTION_ICONS[direction];
                      return (
                        <button
                          key={direction}
                          type="button"
                          aria-pressed={settings.direction === direction}
                          onClick={() => updateSettings({ direction })}
                          className={cn(
                            "inline-flex items-center justify-center gap-2 rounded-md border px-2 py-2 text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                            settings.direction === direction
                              ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                              : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                          )}
                        >
                          <Icon className="size-3.5" aria-hidden="true" />
                          {t(DIRECTION_KEYS[direction])}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  <RangeControl
                    label={t("triangle.width")}
                    value={settings.width}
                    min={TRIANGLE_LIMITS.width[0]}
                    max={TRIANGLE_LIMITS.width[1]}
                    step={1}
                    display={t("triangle.pxValue", {
                      value: settings.width,
                    })}
                    onChange={(value) => updateSettings({ width: value })}
                  />
                  <RangeControl
                    label={t("triangle.height")}
                    value={settings.height}
                    min={TRIANGLE_LIMITS.height[0]}
                    max={TRIANGLE_LIMITS.height[1]}
                    step={1}
                    display={t("triangle.pxValue", {
                      value: settings.height,
                    })}
                    onChange={(value) => updateSettings({ height: value })}
                  />
                  <RangeControl
                    label={t("triangle.rotation")}
                    value={settings.rotation}
                    min={TRIANGLE_LIMITS.rotation[0]}
                    max={TRIANGLE_LIMITS.rotation[1]}
                    step={1}
                    display={t("triangle.degreeValue", {
                      value: settings.rotation,
                    })}
                    onChange={(value) => updateSettings({ rotation: value })}
                  />
                </div>
              </section>

              <section className="p-4 sm:p-5">
                <Label htmlFor="triangle-color">{t("triangle.color")}</Label>
                <div className="mt-2 flex items-center gap-2">
                  <label
                    className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border/80 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card"
                    style={{ backgroundColor: settings.color }}
                  >
                    <input
                      type="color"
                      value={normalizeHex(settings.color) ?? "#000000"}
                      onChange={(event) =>
                        updateSettings({
                          color: event.target.value.toUpperCase(),
                        })
                      }
                      aria-label={t("triangle.color")}
                      className="absolute inset-0 size-full cursor-pointer opacity-0"
                    />
                  </label>
                  <Input
                    id="triangle-color"
                    value={hexDraft}
                    onChange={(event) => commitColor(event.target.value)}
                    onBlur={() => {
                      const normalized = normalizeHex(hexDraft);
                      setHexDraft(normalized ?? settings.color);
                    }}
                    aria-invalid={invalidColor}
                    aria-describedby={
                      invalidColor ? "triangle-color-error" : undefined
                    }
                    spellCheck={false}
                    autoComplete="off"
                    className="h-9 font-mono text-[11px] uppercase"
                  />
                </div>
                {invalidColor ? (
                  <p
                    id="triangle-color-error"
                    className="mt-2 text-[10px] text-destructive"
                  >
                    {t("triangle.invalidColor")}
                  </p>
                ) : null}
                <p className="mt-3 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {t("triangle.urlSynced")}
                </p>
              </section>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel
              title={t("triangle.codeTitle")}
              formats={[
                {
                  id: "css",
                  label: t("triangle.css"),
                  code: generateTriangleCss(settings),
                  note: "border",
                },
                {
                  id: "scss",
                  label: t("triangle.scss"),
                  code: generateTriangleScss(settings),
                  note: "SCSS",
                },
                {
                  id: "jss",
                  label: t("triangle.jss"),
                  code: generateTriangleJss(settings),
                  note: "JSS",
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("triangle.urlSynced")}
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
            <p className="eyebrow">{t("triangle.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Border
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("triangle.tipsTitle")}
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
                    {t(`triangle.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`triangle.${textKey}`)}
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
