import * as React from "react";
import { Download, Shuffle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CodePanel } from "@/components/code-panel";
import { cn } from "@/lib/utils";
import {
  FAKE_FIELDS,
  FAKE_LIMITS,
  generateRecords,
  parseFakeSettings,
  recordsToCsv,
  recordsToJson,
  serializeFakeSettings,
  type FakeFieldId,
  type FakeSettings,
} from "@/tools/fake-data/fake-data";

export function FakeDataWorkspace() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [settings, setSettings] = React.useState<FakeSettings>(() =>
    parseFakeSettings(searchParams),
  );
  const lastSerializedRef = React.useRef(serializeFakeSettings(settings));

  const locale = i18n.language.startsWith("ru") ? "ru" : "en";
  const records = React.useMemo(
    () => generateRecords(settings, locale),
    [locale, settings],
  );
  const columns = React.useMemo(
    () => FAKE_FIELDS.filter((field) => settings.fields.includes(field.id)),
    [settings.fields],
  );
  const selectedFields = React.useMemo(
    () => columns.map((field) => field.id),
    [columns],
  );
  const json = React.useMemo(() => recordsToJson(records), [records]);
  const csv = React.useMemo(
    () => recordsToCsv(records, selectedFields),
    [records, selectedFields],
  );

  React.useEffect(() => {
    const serialized = serializeFakeSettings(settings);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(new URLSearchParams(serialized), { replace: true });
      lastSerializedRef.current = serialized;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [setSearchParams, settings]);

  const updateSettings = (patch: Partial<FakeSettings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  };

  const toggleField = (field: FakeFieldId) => {
    setSettings((current) => {
      const selected = current.fields.includes(field);
      if (selected && current.fields.length <= 1) {
        return current;
      }
      return {
        ...current,
        fields: selected
          ? current.fields.filter((item) => item !== field)
          : [...current.fields, field],
      };
    });
  };

  const newSeed = () => {
    updateSettings({
      seed: Math.floor(Math.random() * 900000) + 100000,
    });
  };

  const downloadJson = () => {
    try {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "susa-fake-data.json";
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success(t("fake.downloaded"));
    } catch {
      toast.error(t("fake.downloadFailed"));
    }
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
                    {t("fake.preview")}
                  </h2>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t("fake.records", { count: settings.count })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={downloadJson}
                  className="inline-flex items-center gap-1.5 self-start rounded-md border border-border/80 px-2.5 py-1.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:self-auto"
                >
                  <Download className="size-3" aria-hidden="true" />
                  {t("fake.downloadJson")}
                </button>
              </figcaption>

              <div
                role="region"
                aria-label={t("fake.tableCaption")}
                tabIndex={0}
                className="max-h-[480px] overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <table className="w-full min-w-[760px] border-collapse text-left text-[11px]">
                  <caption className="sr-only">
                    {t("fake.tableCaption")}
                  </caption>
                  <thead className="sticky top-0 z-10 bg-card shadow-[0_1px_0_hsl(var(--border))]">
                    <tr>
                      <th
                        scope="col"
                        className="w-10 px-4 py-3 font-mono text-[8px] uppercase tracking-wider text-muted-foreground"
                      >
                        #
                      </th>
                      {columns.map((column) => (
                        <th
                          key={column.id}
                          scope="col"
                          className="whitespace-nowrap px-4 py-3 font-mono text-[8px] uppercase tracking-wider text-muted-foreground"
                        >
                          {t(column.labelKey)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {records.map((record, index) => (
                      <tr key={index} className="align-top">
                        <td className="px-4 py-3 font-mono text-[9px] text-muted-foreground">
                          {String(index + 1).padStart(2, "0")}
                        </td>
                        {columns.map((column) => (
                          <td
                            key={column.id}
                            className="max-w-[220px] truncate whitespace-nowrap px-4 py-3 text-foreground"
                            title={String(record[column.id] ?? "")}
                          >
                            {String(record[column.id] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </figure>
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <Label>{t("fake.count")}</Label>
                  <span className="font-mono text-[10px] tabular-nums text-foreground">
                    {t("fake.records", { count: settings.count })}
                  </span>
                </div>
                <Slider
                  value={[settings.count]}
                  min={FAKE_LIMITS.count[0]}
                  max={FAKE_LIMITS.count[1]}
                  step={1}
                  onValueChange={(values) =>
                    updateSettings({
                      count: values[0] ?? settings.count,
                    })
                  }
                  thumbLabel={t("fake.count")}
                  aria-label={t("fake.count")}
                />
                <div className="flex justify-between font-mono text-[8px] text-muted-foreground">
                  <span>{FAKE_LIMITS.count[0]}</span>
                  <span>{FAKE_LIMITS.count[1]}</span>
                </div>
              </section>

              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-medium text-foreground">
                      {t("fake.seed")}
                    </p>
                    <code className="mt-1 block font-mono text-[16px] font-medium tracking-tight text-fig">
                      {settings.seed}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={newSeed}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border/80 px-2.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <Shuffle className="size-3" aria-hidden="true" />
                    {t("fake.newSeed")}
                  </button>
                </div>
                <p className="mt-2 text-[10px] leading-4 text-muted-foreground">
                  {t("fake.seedHint")}
                </p>
              </section>

              <section className="p-4 sm:p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("fake.fields")}
                  </h2>
                  <span className="font-mono text-[9px] text-muted-foreground">
                    {settings.fields.length}/{FAKE_FIELDS.length}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {FAKE_FIELDS.map((field) => {
                    const checked = settings.fields.includes(field.id);
                    const lastSelected =
                      checked && settings.fields.length === 1;

                    return (
                      <label
                        key={field.id}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1.5 text-[10px] transition-colors hover:bg-accent/40",
                          lastSelected
                            ? "cursor-not-allowed opacity-70"
                            : "text-muted-foreground",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={lastSelected}
                          onChange={() => toggleField(field.id)}
                          className="size-3.5 shrink-0 accent-fig"
                        />
                        <span>{t(field.labelKey)}</span>
                      </label>
                    );
                  })}
                </div>
                <p className="mt-3 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {t("fake.urlSynced")}
                </p>
              </section>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel
              title={t("fake.codeTitle")}
              formats={[
                {
                  id: "json",
                  label: t("fake.json"),
                  code: json,
                  note: "JSON",
                },
                {
                  id: "csv",
                  label: t("fake.csv"),
                  code: csv,
                  note: "CSV",
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("fake.urlSynced")}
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
            <p className="eyebrow">{t("fake.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Fake data
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("fake.tipsTitle")}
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
                    {t(`fake.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`fake.${textKey}`)}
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
