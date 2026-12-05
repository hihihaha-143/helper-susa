import * as React from "react";
import { Keyboard, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  MAX_LAYERS,
  PRESETS,
  layerToCss,
  type ShadowLayer,
  type ShadowLayerDraft,
  type ShadowPreset,
} from "@/tools/shadow/shadow-data";
import { normalizeHex } from "@/lib/color";
import { cn } from "@/lib/utils";

interface ShadowControlsProps {
  layers: ShadowLayer[];
  activeLayer: ShadowLayer;
  activePresetId: ShadowPreset["id"] | null;
  onSelectLayer: (id: string) => void;
  onUpdateLayer: (patch: Partial<ShadowLayerDraft>) => void;
  onAddLayer: () => void;
  onRemoveLayer: () => void;
  onApplyPreset: (preset: ShadowPreset) => void;
  onReset: () => void;
}

interface RangeFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  unit?: "px" | "%";
  signed?: boolean;
}

function RangeField({
  label,
  value,
  min,
  max,
  onChange,
  unit = "px",
  signed = false,
}: RangeFieldProps) {
  const { t } = useTranslation();
  const displayValue = `${signed && value > 0 ? "+" : ""}${value} ${unit}`;

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground">
          {label}
        </span>
        <span className="font-mono text-[10px] tabular-nums text-foreground">
          {displayValue}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={1}
        onValueChange={(values) => onChange(values[0] ?? 0)}
        thumbLabel={label}
        thumbValueText={t("shadow.sliderValue", { value })}
        aria-label={label}
      />
    </div>
  );
}

interface ColorFieldProps {
  value: string;
  opacity: number;
  onChange: (color: string) => void;
}

function ColorField({ value, opacity, onChange }: ColorFieldProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = React.useState(value.toUpperCase());
  const [invalid, setInvalid] = React.useState(false);
  const errorId = React.useId();

  React.useEffect(() => {
    setDraft(value.toUpperCase());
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
      <div className="flex items-end gap-3">
        <div>
          <span className="mb-2 block text-[11px] font-medium text-muted-foreground">
            {t("shadow.color")}
          </span>
          <label
            className="relative flex size-11 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-border/80 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card"
            style={{ backgroundColor: value }}
            title={t("shadow.colorHint")}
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
              aria-label={t("shadow.colorHint")}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span className="sr-only">{t("shadow.colorHint")}</span>
          </label>
        </div>

        <div className="min-w-0 flex-1">
          <Label
            htmlFor="shadow-hex"
            className="mb-2 block text-[11px] font-medium text-muted-foreground"
          >
            {t("shadow.hex")}
          </Label>
          <Input
            id="shadow-hex"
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
                setDraft(value.toUpperCase());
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
        </div>

        <div className="hidden shrink-0 pb-2 text-right sm:block">
          <span className="block font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            {t("shadow.opacity")}
          </span>
          <span className="mt-1 block font-mono text-[11px] tabular-nums">
            {opacity}%
          </span>
        </div>
      </div>
      {invalid ? (
        <p id={errorId} className="mt-2 text-[10.5px] text-destructive">
          {t("shadow.colorInvalid")}
        </p>
      ) : null}
    </div>
  );
}

export function ShadowControls({
  layers,
  activeLayer,
  activePresetId,
  onSelectLayer,
  onUpdateLayer,
  onAddLayer,
  onRemoveLayer,
  onApplyPreset,
  onReset,
}: ShadowControlsProps) {
  const { t } = useTranslation();
  const activeLayerIndex = layers.findIndex(
    (layer) => layer.id === activeLayer.id,
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
      <section className="border-b border-border/70 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[13px] font-medium tracking-tight">
            {t("shadow.presets")}
          </h2>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            {t("shadow.reset")}
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-1.5">
          {PRESETS.map((preset) => {
            const selected = preset.id === activePresetId;
            const previewShadow = preset.layers
              .map((layer) => layerToCss({ ...layer, id: "preset" }))
              .join(", ");
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onApplyPreset(preset)}
                className={cn(
                  "group flex flex-col gap-2 rounded-lg border p-2.5 text-left transition-[border-color,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  selected
                    ? "border-fig/35 bg-fig/[0.055]"
                    : "border-border/80 bg-background/40 hover:border-foreground/20 hover:bg-accent/30",
                )}
              >
                <span className="grid h-8 w-full place-items-center rounded-[5px] bg-[#EDE4DA]">
                  <span
                    className="block size-4 rounded-[3px] bg-[#FCFAF7] ring-1 ring-black/[0.04]"
                    style={{ boxShadow: previewShadow }}
                  />
                </span>
                <span className="flex items-center justify-between gap-1">
                  <span className="truncate text-[10px] font-medium">
                    {t(preset.labelKey)}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1 shrink-0 rounded-full",
                      selected ? "bg-fig" : "bg-transparent",
                    )}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="border-b border-border/70 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h2 className="text-[13px] font-medium tracking-tight">
              {t("shadow.layers")}
            </h2>
            <span className="font-mono text-[9px] text-muted-foreground">
              {t("shadow.layersCount", { count: layers.length })}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onRemoveLayer}
              disabled={layers.length <= 1}
              aria-label={t("shadow.removeLayer")}
              title={t("shadow.removeLayer")}
              className="size-8 rounded-md text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAddLayer}
              disabled={layers.length >= MAX_LAYERS}
              className="h-8 gap-1 rounded-md px-2 text-[10px]"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              {t("shadow.addLayer")}
            </Button>
          </div>
        </div>

        <div
          className="mt-3.5 flex flex-wrap gap-1.5"
          role="group"
          aria-label={t("shadow.layers")}
        >
          {layers.map((layer, index) => {
            const active = layer.id === activeLayer.id;
            return (
              <button
                key={layer.id}
                type="button"
                aria-pressed={active}
                aria-label={t("shadow.layer", {
                  index: String(index + 1).padStart(2, "0"),
                })}
                onClick={() => onSelectLayer(layer.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 font-mono text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  active
                    ? "border-fig/35 bg-fig/[0.07] text-foreground"
                    : "border-border/80 text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className="size-2 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: layer.color }}
                  aria-hidden="true"
                />
                {String(index + 1).padStart(2, "0")}
              </button>
            );
          })}
        </div>

        <div
          className="mt-5 border-t border-border/60 pt-4"
          aria-label={t("shadow.layerEditorLabel")}
          role="group"
          key={activeLayer.id}
        >
          <p className="mb-4 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            {t("shadow.layer", { index: activeLayerIndex + 1 })}
          </p>

          <div className="grid grid-cols-2 gap-x-4 gap-y-4">
            <RangeField
              label={t("shadow.offsetX")}
              value={activeLayer.x}
              min={-64}
              max={64}
              signed
              onChange={(value) => onUpdateLayer({ x: value })}
            />
            <RangeField
              label={t("shadow.offsetY")}
              value={activeLayer.y}
              min={-64}
              max={64}
              signed
              onChange={(value) => onUpdateLayer({ y: value })}
            />
            <RangeField
              label={t("shadow.blur")}
              value={activeLayer.blur}
              min={0}
              max={120}
              onChange={(value) => onUpdateLayer({ blur: value })}
            />
            <RangeField
              label={t("shadow.spread")}
              value={activeLayer.spread}
              min={-40}
              max={60}
              signed
              onChange={(value) => onUpdateLayer({ spread: value })}
            />
          </div>
        </div>
      </section>

      <section className="p-4 sm:p-5">
        <ColorField
          value={activeLayer.color}
          opacity={activeLayer.opacity}
          onChange={(color) => onUpdateLayer({ color })}
        />

        <div className="mt-4">
          <RangeField
            label={t("shadow.opacity")}
            value={activeLayer.opacity}
            min={0}
            max={100}
            unit="%"
            onChange={(value) => onUpdateLayer({ opacity: value })}
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-border/75 bg-background/40 px-3.5 py-3">
          <div>
            <Label htmlFor="shadow-inset" className="cursor-pointer">
              {t("shadow.inset")}
            </Label>
            <p className="mt-1 text-[10.5px] leading-4 text-muted-foreground">
              {t("shadow.insetHint")}
            </p>
          </div>
          <Switch
            id="shadow-inset"
            checked={activeLayer.inset}
            onCheckedChange={(checked) => onUpdateLayer({ inset: checked })}
          />
        </div>

        <p className="mt-4 flex items-start gap-2 text-[10px] leading-4 text-muted-foreground">
          <Keyboard className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
          {t("shadow.shortcuts")}
        </p>
      </section>
    </div>
  );
}
