import * as React from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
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
  GRADIENT_LIMITS,
  GRADIENT_PRESETS,
  GRADIENT_TYPES,
  RADIAL_SHAPES,
  clampGradient,
  createDefaultGradient,
  createStop,
  generateGradientCss,
  generateGradientTailwind,
  gradientValue,
  parseGradient,
  serializeGradient,
  type GradientSettings,
  type GradientStop,
  type GradientType,
  type RadialShape,
} from "@/tools/gradient/gradient-data";

const TYPE_KEYS: Record<GradientType, string> = {
  linear: "gradient.linear",
  radial: "gradient.radial",
  conic: "gradient.conic",
};

const SHAPE_KEYS: Record<RadialShape, string> = {
  circle: "gradient.circle",
  ellipse: "gradient.ellipse",
};

interface StopRowProps {
  stop: GradientStop;
  index: number;
  canRemove: boolean;
  onChange: (id: string, patch: Partial<GradientStop>) => void;
  onRemove: (id: string) => void;
}

function StopRow({ stop, index, canRemove, onChange, onRemove }: StopRowProps) {
  const { t } = useTranslation();
  const [hexDraft, setHexDraft] = React.useState(stop.color);

  React.useEffect(() => {
    setHexDraft(stop.color);
  }, [stop.color]);

  const commitHex = (value: string) => {
    setHexDraft(value);
    const normalized = normalizeHex(value);
    if (normalized) {
      onChange(stop.id, { color: normalized });
    }
  };

  return (
    <div className="rounded-lg border border-border/75 bg-background/40 p-2.5">
      <div className="flex items-center gap-2">
        <label
          className="relative size-7 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border/80 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card"
          style={{ backgroundColor: stop.color }}
        >
          <input
            type="color"
            value={normalizeHex(stop.color) ?? "#000000"}
            onChange={(event) =>
              onChange(stop.id, {
                color: event.target.value.toUpperCase(),
              })
            }
            aria-label={t("gradient.stopColor", { index: index + 1 })}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
        <Input
          value={hexDraft}
          onChange={(event) => commitHex(event.target.value)}
          onBlur={() => {
            const normalized = normalizeHex(hexDraft);
            setHexDraft(normalized ?? stop.color);
          }}
          aria-label={t("gradient.stopColor", { index: index + 1 })}
          spellCheck={false}
          autoComplete="off"
          className="h-8 min-w-0 flex-1 font-mono text-[11px] uppercase"
        />
        <button
          type="button"
          onClick={() => onRemove(stop.id)}
          disabled={!canRemove}
          title={t("gradient.minStops")}
          aria-label={t("gradient.removeStop", { index: index + 1 })}
          className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/[0.06] hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
            {t("gradient.stopPosition", { index: index + 1 })}
          </span>
          <span className="font-mono text-[9px] tabular-nums text-foreground">
            {t("gradient.percent", {
              value: Math.round(stop.position),
            })}
          </span>
        </div>
        <Slider
          value={[stop.position]}
          min={GRADIENT_LIMITS.position[0]}
          max={GRADIENT_LIMITS.position[1]}
          step={1}
          onValueChange={(values) =>
            onChange(stop.id, { position: values[0] ?? stop.position })
          }
          thumbLabel={t("gradient.stopPosition", { index: index + 1 })}
          aria-label={t("gradient.stopPosition", { index: index + 1 })}
          className="py-1.5"
        />
      </div>
    </div>
  );
}

export function GradientWorkspace() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [settings, setSettings] = React.useState<GradientSettings>(() =>
    parseGradient(searchParams),
  );
  const lastSerializedRef = React.useRef(serializeGradient(settings));

  React.useEffect(() => {
    const serialized = serializeGradient(settings);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(new URLSearchParams(serialized), { replace: true });
      lastSerializedRef.current = serialized;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [setSearchParams, settings]);

  const updateSettings = (patch: Partial<GradientSettings>) => {
    setSettings((current) => clampGradient({ ...current, ...patch }));
  };

  const updateStop = (id: string, patch: Partial<GradientStop>) => {
    setSettings((current) =>
      clampGradient({
        ...current,
        stops: current.stops.map((stop) =>
          stop.id === id ? { ...stop, ...patch } : stop,
        ),
      }),
    );
  };

  const addStop = () => {
    if (settings.stops.length >= GRADIENT_LIMITS.stops[1]) {
      toast(t("gradient.maxStops"));
      return;
    }

    setSettings((current) => {
      const sorted = [...current.stops].sort(
        (first, second) => first.position - second.position,
      );
      let position = 50;
      let largestGap = -1;
      for (let index = 0; index < sorted.length - 1; index += 1) {
        const gap = sorted[index + 1]!.position - sorted[index]!.position;
        if (gap > largestGap) {
          largestGap = gap;
          position = sorted[index]!.position + gap / 2;
        }
      }

      return clampGradient({
        ...current,
        stops: [...current.stops, createStop("#C89DBA", position)],
      });
    });
  };

  const removeStop = (id: string) => {
    if (settings.stops.length <= GRADIENT_LIMITS.stops[0]) {
      toast(t("gradient.minStops"));
      return;
    }
    setSettings((current) => ({
      ...current,
      stops: current.stops.filter((stop) => stop.id !== id),
    }));
  };

  const applyPreset = (preset: GradientSettings) => {
    setSettings({
      ...preset,
      stops: preset.stops.map((stop) => createStop(stop.color, stop.position)),
    });
  };

  const reset = () => {
    setSettings(createDefaultGradient());
    toast.success(t("gradient.resetDone"));
  };

  const value = gradientValue(settings);
  const sortedStops = [...settings.stops].sort(
    (first, second) => first.position - second.position,
  );
  const showAngle = settings.type !== "radial";
  const showPosition = settings.type !== "linear";

  return (
    <>
      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <figure className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <figcaption className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
                  </span>
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("gradient.preview")}
                  </h2>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t("gradient.previewMeta")}
                  </span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {t(`gradient.${settings.type}`)} ·{" "}
                  {t("gradient.stopsCount", {
                    count: settings.stops.length,
                  })}
                </span>
              </figcaption>

              <div
                role="img"
                aria-label={t("gradient.previewAria")}
                className="relative min-h-[430px] overflow-hidden"
                style={{ backgroundImage: value }}
              >
                <div className="absolute bottom-4 left-4 rounded-lg bg-[#211820]/90 px-3 py-2 text-[#F4EDE7] shadow-lg">
                  <p className="font-mono text-[9px] uppercase tracking-wider">
                    {t(`gradient.${settings.type}`)}
                  </p>
                  <p className="mt-1 font-mono text-[10px] opacity-80">
                    {settings.type === "radial"
                      ? `${settings.shape} · ${Math.round(settings.posX)}% ${Math.round(settings.posY)}%`
                      : `${Math.round(settings.angle)}deg`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border/70 px-4 py-3">
                {sortedStops.map((stop) => (
                  <span
                    key={stop.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2 py-1 font-mono text-[9px] text-muted-foreground"
                  >
                    <span
                      className="size-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: stop.color }}
                      aria-hidden="true"
                    />
                    {Math.round(stop.position)}%
                  </span>
                ))}
              </div>
            </figure>
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("gradient.settings")}
                  </h2>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    {t("gradient.reset")}
                  </button>
                </div>

                <div className="mt-4">
                  <Label>{t("gradient.type")}</Label>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {GRADIENT_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={settings.type === type}
                        onClick={() => updateSettings({ type })}
                        className={cn(
                          "rounded-md border px-1.5 py-2 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          settings.type === type
                            ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                            : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                        )}
                      >
                        {t(TYPE_KEYS[type])}
                      </button>
                    ))}
                  </div>
                </div>

                {settings.type === "radial" ? (
                  <div className="mt-4">
                    <Label>{t("gradient.shape")}</Label>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {RADIAL_SHAPES.map((shape) => (
                        <button
                          key={shape}
                          type="button"
                          aria-pressed={settings.shape === shape}
                          onClick={() => updateSettings({ shape })}
                          className={cn(
                            "rounded-md border px-2 py-2 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                            settings.shape === shape
                              ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                              : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                          )}
                        >
                          {t(SHAPE_KEYS[shape])}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="mt-4 grid grid-cols-2 gap-x-4">
                  {showAngle ? (
                    <div className="col-span-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {t("gradient.angle")}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-foreground">
                          {t("gradient.degrees", {
                            value: Math.round(settings.angle),
                          })}
                        </span>
                      </div>
                      <Slider
                        value={[settings.angle]}
                        min={GRADIENT_LIMITS.angle[0]}
                        max={GRADIENT_LIMITS.angle[1]}
                        step={1}
                        onValueChange={(values) =>
                          updateSettings({ angle: values[0] ?? settings.angle })
                        }
                        thumbLabel={t("gradient.angle")}
                        aria-label={t("gradient.angle")}
                      />
                    </div>
                  ) : null}

                  {showPosition ? (
                    <>
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[11px] font-medium text-muted-foreground">
                            {t("gradient.positionX")}
                          </span>
                          <span className="font-mono text-[10px] tabular-nums text-foreground">
                            {t("gradient.percent", {
                              value: Math.round(settings.posX),
                            })}
                          </span>
                        </div>
                        <Slider
                          value={[settings.posX]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(values) =>
                            updateSettings({ posX: values[0] ?? settings.posX })
                          }
                          thumbLabel={t("gradient.positionX")}
                          aria-label={t("gradient.positionX")}
                        />
                      </div>
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[11px] font-medium text-muted-foreground">
                            {t("gradient.positionY")}
                          </span>
                          <span className="font-mono text-[10px] tabular-nums text-foreground">
                            {t("gradient.percent", {
                              value: Math.round(settings.posY),
                            })}
                          </span>
                        </div>
                        <Slider
                          value={[settings.posY]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(values) =>
                            updateSettings({ posY: values[0] ?? settings.posY })
                          }
                          thumbLabel={t("gradient.positionY")}
                          aria-label={t("gradient.positionY")}
                        />
                      </div>
                    </>
                  ) : null}
                </div>

                <div className="mt-5">
                  <Label>{t("gradient.presets")}</Label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {GRADIENT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset.settings)}
                        className="rounded-full border border-border/80 px-2.5 py-1.5 text-[9px] text-muted-foreground transition-colors hover:border-fig/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        {t(preset.labelKey)}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-[13px] font-medium tracking-tight">
                      {t("gradient.stops")}
                    </h2>
                    <span className="font-mono text-[9px] text-muted-foreground">
                      {t("gradient.stopsCount", {
                        count: settings.stops.length,
                      })}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={addStop}
                    disabled={settings.stops.length >= GRADIENT_LIMITS.stops[1]}
                    title={t("gradient.maxStops")}
                    className="inline-flex items-center gap-1 rounded-md border border-border/80 px-2 py-1 text-[9px] text-muted-foreground transition-colors hover:border-fig/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="size-3" aria-hidden="true" />
                    {t("gradient.addStop")}
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {settings.stops.map((stop, index) => (
                    <StopRow
                      key={stop.id}
                      stop={stop}
                      index={index}
                      canRemove={
                        settings.stops.length > GRADIENT_LIMITS.stops[0]
                      }
                      onChange={updateStop}
                      onRemove={removeStop}
                    />
                  ))}
                </div>
                <p className="mt-3 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                  {t("gradient.urlSynced")}
                </p>
              </section>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel
              title={t("gradient.codeTitle")}
              formats={[
                {
                  id: "css",
                  label: t("gradient.css"),
                  code: generateGradientCss(settings),
                  note: "background-image",
                },
                {
                  id: "tailwind",
                  label: t("gradient.tailwind"),
                  code: generateGradientTailwind(settings),
                  note: "bg-[…]",
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("gradient.urlSynced")}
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
            <p className="eyebrow">{t("gradient.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Gradient
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("gradient.tipsTitle")}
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
                    {t(`gradient.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`gradient.${textKey}`)}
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
