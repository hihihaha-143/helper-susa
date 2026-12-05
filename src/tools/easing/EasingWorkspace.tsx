import * as React from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CodePanel } from "@/components/code-panel";
import {
  DEFAULT_EASING,
  EASING_LIMITS,
  EASING_PRESETS,
  clampEasing,
  cubicBezier,
  formatNumber,
  generateEasingCss,
  generateEasingTailwind,
  parseEasing,
  serializeEasing,
  type EasingSettings,
} from "@/tools/easing/easing-data";
import { cn } from "@/lib/utils";

const GRAPH_WIDTH = 360;
const GRAPH_HEIGHT = 280;
const GRAPH_PADDING = 26;
const Y_MIN = -0.5;
const Y_MAX = 1.8;
const PLOT_WIDTH = GRAPH_WIDTH - GRAPH_PADDING * 2;
const PLOT_HEIGHT = GRAPH_HEIGHT - GRAPH_PADDING * 2;
const WORD = "MOTION";

function graphX(value: number): number {
  return GRAPH_PADDING + value * PLOT_WIDTH;
}

function graphY(value: number): number {
  return GRAPH_PADDING + ((Y_MAX - value) / (Y_MAX - Y_MIN)) * PLOT_HEIGHT;
}

interface CurveEditorProps {
  settings: EasingSettings;
  onChange: (patch: Partial<EasingSettings>) => void;
}

function CurveEditor({ settings, onChange }: CurveEditorProps) {
  const { t } = useTranslation();
  const svgRef = React.useRef<SVGSVGElement>(null);
  const dragRef = React.useRef<1 | 2 | null>(null);

  const beginDrag = (
    point: 1 | 2,
    event: React.PointerEvent<SVGCircleElement>,
  ) => {
    event.preventDefault();
    svgRef.current?.setPointerCapture(event.pointerId);
    dragRef.current = point;
  };

  const movePoint = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current || !svgRef.current) {
      return;
    }

    const rect = svgRef.current.getBoundingClientRect();
    const xInSvg = ((event.clientX - rect.left) / rect.width) * GRAPH_WIDTH;
    const yInSvg = ((event.clientY - rect.top) / rect.height) * GRAPH_HEIGHT;
    const x = Math.min(1, Math.max(0, (xInSvg - GRAPH_PADDING) / PLOT_WIDTH));
    const y = Math.min(
      EASING_LIMITS.y[1],
      Math.max(
        EASING_LIMITS.y[0],
        Y_MAX - ((yInSvg - GRAPH_PADDING) / PLOT_HEIGHT) * (Y_MAX - Y_MIN),
      ),
    );

    const roundedX = Math.round(x * 100) / 100;
    const roundedY = Math.round(y * 100) / 100;

    onChange(
      dragRef.current === 1
        ? { x1: roundedX, y1: roundedY }
        : { x2: roundedX, y2: roundedY },
    );
  };

  const endDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) {
      return;
    }
    dragRef.current = null;
    if (svgRef.current?.hasPointerCapture(event.pointerId)) {
      svgRef.current.releasePointerCapture(event.pointerId);
    }
  };

  const curvePath = `M ${graphX(0)} ${graphY(0)} C ${graphX(settings.x1)} ${graphY(settings.y1)}, ${graphX(settings.x2)} ${graphY(settings.y2)}, ${graphX(1)} ${graphY(1)}`;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`}
      role="img"
      aria-label={t("easing.curveLabel", { values: cubicBezier(settings) })}
      className="h-auto w-full touch-none select-none"
      onPointerMove={movePoint}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {[0, 0.25, 0.5, 0.75, 1].map((value) => (
        <line
          key={`x-${value}`}
          x1={graphX(value)}
          x2={graphX(value)}
          y1={GRAPH_PADDING}
          y2={GRAPH_HEIGHT - GRAPH_PADDING}
          style={{ stroke: "hsl(var(--border))" }}
          strokeWidth={1}
          strokeDasharray={value === 0 || value === 1 ? undefined : "3 5"}
        />
      ))}
      {[0, 1].map((value) => (
        <line
          key={`y-${value}`}
          x1={GRAPH_PADDING}
          x2={GRAPH_WIDTH - GRAPH_PADDING}
          y1={graphY(value)}
          y2={graphY(value)}
          style={{ stroke: "hsl(var(--border))" }}
          strokeWidth={1}
          strokeDasharray={value === 0 || value === 1 ? undefined : "3 5"}
        />
      ))}

      <line
        x1={graphX(0)}
        y1={graphY(0)}
        x2={graphX(settings.x1)}
        y2={graphY(settings.y1)}
        style={{ stroke: "hsl(var(--fig-soft))" }}
        strokeWidth={1.25}
        strokeDasharray="4 5"
      />
      <line
        x1={graphX(1)}
        y1={graphY(1)}
        x2={graphX(settings.x2)}
        y2={graphY(settings.y2)}
        style={{ stroke: "hsl(var(--fig-soft))" }}
        strokeWidth={1.25}
        strokeDasharray="4 5"
      />

      <path
        d={curvePath}
        fill="none"
        style={{ stroke: "hsl(var(--fig))" }}
        strokeWidth={2.5}
        strokeLinecap="round"
      />

      <circle
        cx={graphX(settings.x1)}
        cy={graphY(settings.y1)}
        r={7}
        className="cursor-grab active:cursor-grabbing"
        style={{
          fill: "hsl(var(--fig))",
          stroke: "hsl(var(--background))",
        }}
        strokeWidth={2.5}
        onPointerDown={(event) => beginDrag(1, event)}
      />
      <circle
        cx={graphX(settings.x2)}
        cy={graphY(settings.y2)}
        r={7}
        className="cursor-grab active:cursor-grabbing"
        style={{
          fill: "hsl(var(--fig))",
          stroke: "hsl(var(--background))",
        }}
        strokeWidth={2.5}
        onPointerDown={(event) => beginDrag(2, event)}
      />
      <circle
        cx={graphX(0)}
        cy={graphY(0)}
        r={3.5}
        style={{ fill: "hsl(var(--muted-foreground))" }}
      />
      <circle
        cx={graphX(1)}
        cy={graphY(1)}
        r={3.5}
        style={{ fill: "hsl(var(--muted-foreground))" }}
      />
    </svg>
  );
}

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
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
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

export function EasingWorkspace() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [settings, setSettings] = React.useState<EasingSettings>(() =>
    parseEasing(searchParams),
  );
  const shouldReduceMotion = useReducedMotion();
  const [playing, setPlaying] = React.useState(!shouldReduceMotion);
  const [replayKey, setReplayKey] = React.useState(0);
  const lastSerializedRef = React.useRef(serializeEasing(settings));

  React.useEffect(() => {
    const serialized = serializeEasing(settings);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(new URLSearchParams(serialized), { replace: true });
      lastSerializedRef.current = serialized;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [setSearchParams, settings]);

  const updateSettings = (patch: Partial<EasingSettings>) => {
    setSettings((current) => clampEasing({ ...current, ...patch }));
  };

  const applyPreset = (preset: EasingSettings) => {
    setSettings((current) => ({ ...preset, duration: current.duration }));
    setPlaying(true);
  };

  const reset = () => {
    setSettings(DEFAULT_EASING);
    setPlaying(true);
    setReplayKey((current) => current + 1);
    toast.success(t("easing.resetDone"));
  };

  const replay = () => {
    setReplayKey((current) => current + 1);
    setPlaying(true);
  };

  const animationStyle: React.CSSProperties = {
    animationName:
      shouldReduceMotion && !playing ? "none" : "susa-easing-track",
    animationDuration: `${settings.duration}ms`,
    animationTimingFunction: cubicBezier(settings),
    animationIterationCount: "infinite",
    animationDirection: "alternate",
    animationPlayState: playing ? "running" : "paused",
    left: "6%",
  };

  const letterAnimation = (index: number): React.CSSProperties => ({
    animationName: shouldReduceMotion && !playing ? "none" : "susa-easing-wave",
    animationDuration: `${Math.max(settings.duration, 260)}ms`,
    animationTimingFunction: cubicBezier(settings),
    animationDelay: `${index * 60}ms`,
    animationIterationCount: "infinite",
    animationDirection: "alternate",
    animationPlayState: playing ? "running" : "paused",
  });

  return (
    <>
      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <figure className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <figcaption className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
                  </span>
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("easing.preview")}
                  </h2>
                  <span className="hidden font-mono text-[9px] uppercase tracking-wider text-muted-foreground sm:inline">
                    {t("easing.previewMeta")}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPlaying((value) => !value)}
                    aria-pressed={playing}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border/80 px-2.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    {playing ? (
                      <Pause className="size-3" aria-hidden="true" />
                    ) : (
                      <Play className="size-3" aria-hidden="true" />
                    )}
                    {playing ? t("easing.pause") : t("easing.play")}
                  </button>
                  <button
                    type="button"
                    onClick={replay}
                    aria-label={t("easing.replay")}
                    title={t("easing.replay")}
                    className="grid size-8 place-items-center rounded-md border border-border/80 text-muted-foreground transition-colors hover:border-fig/25 hover:bg-accent/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </figcaption>

              <div
                key={replayKey}
                className="relative min-h-[420px] overflow-hidden bg-[#211820] px-5 py-8 sm:px-8"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, rgba(244,237,231,0.10) 1px, transparent 0)",
                  backgroundSize: "20px 20px",
                }}
              >
                <div className="flex min-h-[220px] items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="flex select-none items-baseline justify-center overflow-hidden text-[clamp(3.1rem,9vw,6.2rem)] font-medium leading-none tracking-[-0.09em] text-[#F4EDE7]"
                  >
                    {WORD.split("").map((letter, index) => (
                      <span
                        key={`${letter}-${index}`}
                        className="inline-block will-change-transform"
                        style={letterAnimation(index)}
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative mt-2 h-20">
                  <span className="absolute left-[6%] right-[6%] top-1/2 h-px -translate-y-1/2 bg-white/15" />
                  <span
                    className="absolute top-1/2 size-12 -translate-y-1/2 rounded-2xl bg-[#C89DBA] shadow-[0_0_0_6px_rgba(200,157,186,0.12)] will-change-[left]"
                    style={animationStyle}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between font-mono text-[8px] uppercase tracking-wider text-white/70">
                  <span>0 ms</span>
                  <span>
                    {t("easing.msValue", { value: settings.duration })}
                  </span>
                </div>

                <p className="absolute bottom-4 right-5 font-mono text-[8px] uppercase tracking-[0.16em] text-white/70">
                  {cubicBezier(settings)}
                </p>
              </div>
            </figure>
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-[13px] font-medium tracking-tight">
                      {t("easing.curve")}
                    </h2>
                    <span className="font-mono text-[9px] text-muted-foreground">
                      {cubicBezier(settings)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    {t("common.reset")}
                  </button>
                </div>

                <div className="mt-3 rounded-xl border border-border/70 bg-background/40 p-2">
                  <CurveEditor settings={settings} onChange={updateSettings} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                  {(
                    [
                      ["X1", "x1"],
                      ["Y1", "y1"],
                      ["X2", "x2"],
                      ["Y2", "y2"],
                    ] as const
                  ).map(([label, key]) => (
                    <RangeControl
                      key={key}
                      label={label}
                      value={settings[key]}
                      min={
                        key.startsWith("x")
                          ? EASING_LIMITS.x[0]
                          : EASING_LIMITS.y[0]
                      }
                      max={
                        key.startsWith("x")
                          ? EASING_LIMITS.x[1]
                          : EASING_LIMITS.y[1]
                      }
                      step={0.01}
                      display={formatNumber(settings[key])}
                      onChange={(value) =>
                        updateSettings({
                          [key]: value,
                        } as Partial<EasingSettings>)
                      }
                    />
                  ))}
                </div>

                <div className="mt-4">
                  <RangeControl
                    label={t("easing.duration")}
                    value={settings.duration}
                    min={EASING_LIMITS.duration[0]}
                    max={EASING_LIMITS.duration[1]}
                    step={50}
                    display={t("easing.msValue", { value: settings.duration })}
                    onChange={(value) => updateSettings({ duration: value })}
                  />
                </div>
              </section>

              <section className="border-b border-border/70 p-4 sm:p-5">
                <Label>{t("easing.presets")}</Label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {EASING_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.settings)}
                      className={cn(
                        "rounded-full border px-2.5 py-1.5 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        cubicBezier(preset.settings) === cubicBezier(settings)
                          ? "border-fig/30 bg-fig/[0.06] text-foreground"
                          : "border-border/80 text-muted-foreground hover:border-fig/25 hover:text-foreground",
                      )}
                    >
                      {t(preset.labelKey)}
                    </button>
                  ))}
                </div>
              </section>

              <section className="p-4 sm:p-5">
                <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {t("easing.urlSynced")}
                </p>
              </section>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel
              title={t("easing.codeTitle")}
              formats={[
                {
                  id: "css",
                  label: t("easing.css"),
                  code: generateEasingCss(settings),
                  note: "cubic-bezier",
                },
                {
                  id: "tailwind",
                  label: t("easing.tailwind"),
                  code: generateEasingTailwind(settings),
                  note: "ease-[…]",
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("easing.urlSynced")}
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
            <p className="eyebrow">{t("easing.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Motion
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("easing.tipsTitle")}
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
                    {t(`easing.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`easing.${textKey}`)}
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
