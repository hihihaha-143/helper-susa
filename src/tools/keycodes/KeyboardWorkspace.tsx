import * as React from "react";
import { Keyboard, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { CodePanel } from "@/components/code-panel";
import { cn } from "@/lib/utils";
import { KEYBOARD_ROWS } from "@/tools/keycodes/keyboard-layout";

interface CapturedEvent {
  id: number;
  type: "keydown";
  key: string;
  code: string;
  keyCode: number;
  which: number;
  location: number;
  repeat: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

const PREVENT_SCROLL_KEYS = new Set([
  " ",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);

function displayKey(key: string): string {
  if (key === " ") {
    return "Space";
  }
  if (key === "Escape") {
    return "Esc";
  }
  if (key === "Control") {
    return "Ctrl";
  }
  if (key.length > 12) {
    return key.slice(0, 12);
  }
  return key;
}

function eventPayload(
  event: CapturedEvent | null,
): Record<string, unknown> | null {
  if (!event) {
    return null;
  }
  const payload: Record<string, unknown> = { ...event };
  delete payload.id;
  return payload;
}

function handlerCode(event: CapturedEvent | null): string {
  if (!event) {
    return `// Focus the inspector and press a key to generate a handler.`;
  }

  const conditions: string[] = [];
  if (event.ctrlKey) conditions.push("event.ctrlKey");
  if (event.altKey) conditions.push("event.altKey");
  if (event.shiftKey) conditions.push("event.shiftKey");
  if (event.metaKey) conditions.push("event.metaKey");
  conditions.push(`event.code === "${event.code}"`);

  return `window.addEventListener("keydown", (event) => {\n  if (${conditions.join(" && ")}) {\n    event.preventDefault();\n    // your action\n  }\n});`;
}

export function KeyboardWorkspace() {
  const { t } = useTranslation();
  const [lastEvent, setLastEvent] = React.useState<CapturedEvent | null>(null);
  const [history, setHistory] = React.useState<CapturedEvent[]>([]);
  const [isFocused, setIsFocused] = React.useState(false);
  const sequenceRef = React.useRef(0);
  const stageRef = React.useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (PREVENT_SCROLL_KEYS.has(event.key)) {
      event.preventDefault();
    }

    sequenceRef.current += 1;
    const captured: CapturedEvent = {
      id: sequenceRef.current,
      type: "keydown",
      key: event.key,
      code: event.code,
      keyCode: event.keyCode,
      which: event.which,
      location: event.location,
      repeat: event.repeat,
      ctrlKey: event.ctrlKey,
      altKey: event.altKey,
      shiftKey: event.shiftKey,
      metaKey: event.metaKey,
    };

    setLastEvent(captured);
    setHistory((current) => [captured, ...current].slice(0, 6));
  };

  const clear = () => {
    setLastEvent(null);
    setHistory([]);
  };

  const keyDisplay = lastEvent ? displayKey(lastEvent.key) : null;

  return (
    <>
      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <figure className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <figcaption className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
                  </span>
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("keycodes.preview")}
                  </h2>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t("keycodes.previewMeta")}
                  </span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {isFocused ? "LIVE" : "IDLE"}
                </span>
              </figcaption>

              <div className="p-4 sm:p-6">
                <div
                  ref={stageRef}
                  tabIndex={0}
                  role="group"
                  aria-label={t("keycodes.stageAria")}
                  aria-describedby="keycodes-stage-hint"
                  onClick={() => stageRef.current?.focus()}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  onKeyDown={handleKeyDown}
                  className={cn(
                    "rounded-xl border border-dashed p-4 transition-[border-color,box-shadow,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:p-5",
                    isFocused
                      ? "border-fig/35 bg-fig/[0.025]"
                      : "border-border/70 bg-muted/[0.16]",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-foreground">
                        {isFocused
                          ? t("keycodes.stageFocused")
                          : t("keycodes.stageHint")}
                      </p>
                      <p
                        id="keycodes-stage-hint"
                        className="mt-1 text-[10px] leading-4 text-muted-foreground"
                      >
                        {t("keycodes.keyboardHint")}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-1 font-mono text-[8px] uppercase tracking-wider",
                        isFocused
                          ? "border-fig/25 text-fig"
                          : "border-border/80 text-muted-foreground",
                      )}
                      aria-hidden="true"
                    >
                      {isFocused ? "listening" : "focus"}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-col items-center">
                    <div
                      aria-hidden="true"
                      className={cn(
                        "grid min-h-24 min-w-24 place-items-center rounded-2xl border px-4 py-4",
                        lastEvent
                          ? "border-fig/30 bg-fig text-[#F7F3ED] shadow-card"
                          : "border-border/80 bg-card text-muted-foreground",
                      )}
                    >
                      {keyDisplay ? (
                        <span className="max-w-[8ch] break-all text-center font-mono text-[clamp(1.35rem,4vw,2.2rem)] font-medium tracking-tight">
                          {keyDisplay}
                        </span>
                      ) : (
                        <Keyboard className="size-8" />
                      )}
                    </div>
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {lastEvent ? lastEvent.code : t("keycodes.noEvent")}
                    </p>
                    {!lastEvent ? (
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {t("keycodes.noEventHint")}
                      </p>
                    ) : null}
                  </div>

                  <div aria-hidden="true" className="mt-6 overflow-x-auto pb-1">
                    <div className="mx-auto min-w-[620px] max-w-[740px] space-y-1">
                      {KEYBOARD_ROWS.map((row, rowIndex) => (
                        <div key={rowIndex} className="flex gap-1">
                          {row.map((key) => (
                            <kbd
                              key={key.code}
                              style={{
                                flexGrow: key.units ?? 1,
                                flexBasis: 0,
                                flexShrink: 1,
                              }}
                              className={cn(
                                "flex h-8 min-w-0 items-center justify-center overflow-hidden rounded-[5px] border px-1 font-mono text-[8px] transition-colors",
                                lastEvent?.code === key.code
                                  ? "border-fig bg-fig text-[#F7F3ED]"
                                  : "border-border/75 bg-background/60 text-muted-foreground",
                              )}
                            >
                              <span className="truncate">{key.label}</span>
                            </kbd>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="mt-3 text-center font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                    {t("keycodes.eventNote")} · {t("keycodes.browserHint")}
                  </p>
                </div>

                <p className="sr-only" aria-live="polite">
                  {lastEvent
                    ? t("keycodes.eventSummary", {
                        key: displayKey(lastEvent.key),
                        code: lastEvent.code,
                      })
                    : ""}
                </p>
              </div>
            </figure>
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("keycodes.lastEvent")}
                  </h2>
                  <button
                    type="button"
                    onClick={clear}
                    disabled={!lastEvent}
                    className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    {t("keycodes.clear")}
                  </button>
                </div>

                {lastEvent ? (
                  <>
                    <dl className="mt-4 grid grid-cols-2 gap-2">
                      {(
                        [
                          [
                            t("keycodes.key"),
                            lastEvent.key === " " ? '" "' : lastEvent.key,
                          ],
                          [t("keycodes.code"), lastEvent.code],
                          [t("keycodes.keyCode"), String(lastEvent.keyCode)],
                          [t("keycodes.which"), String(lastEvent.which)],
                          [t("keycodes.location"), String(lastEvent.location)],
                          [
                            t("keycodes.repeat"),
                            lastEvent.repeat
                              ? t("keycodes.yes")
                              : t("keycodes.no"),
                          ],
                        ] as const
                      ).map(([label, value]) => (
                        <div
                          key={label}
                          className="min-w-0 rounded-lg border border-border/70 bg-background/40 p-2.5"
                        >
                          <dt className="font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                            {label}
                          </dt>
                          <dd className="mt-1 truncate font-mono text-[11px] text-foreground">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-4">
                      <p className="text-[10px] font-medium text-muted-foreground">
                        {t("keycodes.modifiers")}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(
                          [
                            [t("keycodes.ctrl"), lastEvent.ctrlKey],
                            [t("keycodes.alt"), lastEvent.altKey],
                            [t("keycodes.shift"), lastEvent.shiftKey],
                            [t("keycodes.meta"), lastEvent.metaKey],
                          ] as const
                        ).map(([label, active]) => (
                          <span
                            key={label}
                            className={cn(
                              "rounded-full border px-2 py-1 font-mono text-[9px]",
                              active
                                ? "border-fig/30 bg-fig/[0.06] text-foreground"
                                : "border-border/70 text-muted-foreground",
                            )}
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="mt-4 rounded-xl border border-dashed border-border/80 px-4 py-8 text-center">
                    <Keyboard
                      className="mx-auto size-6 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-[12px] font-medium">
                      {t("keycodes.noEvent")}
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                      {t("keycodes.noEventHint")}
                    </p>
                  </div>
                )}
              </section>

              <section className="p-4 sm:p-5">
                <h2 className="text-[13px] font-medium tracking-tight">
                  {t("keycodes.history")}
                </h2>
                {history.length > 0 ? (
                  <ol className="mt-3 space-y-1.5">
                    {history.map((entry) => (
                      <li
                        key={entry.id}
                        className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-background/30 px-2.5 py-1.5"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <kbd className="inline-flex min-w-6 justify-center rounded border border-border/70 bg-background/60 px-1 py-0.5 font-mono text-[9px]">
                            {displayKey(entry.key)}
                          </kbd>
                          {entry.repeat ? (
                            <span
                              className="text-[8px] text-muted-foreground"
                              title={t("keycodes.repeat")}
                            >
                              ↻
                            </span>
                          ) : null}
                        </span>
                        <code className="truncate font-mono text-[9px] text-muted-foreground">
                          {entry.code}
                        </code>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-2 text-[10px] leading-4 text-muted-foreground">
                    {t("keycodes.historyEmpty")}
                  </p>
                )}
              </section>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel
              title={t("keycodes.codeTitle")}
              formats={[
                {
                  id: "javascript",
                  label: t("keycodes.javascript"),
                  code: handlerCode(lastEvent),
                  note: "keydown",
                },
                {
                  id: "json",
                  label: t("keycodes.json"),
                  code: JSON.stringify(eventPayload(lastEvent), null, 2),
                  note: "event",
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("keycodes.eventNote")}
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
            <p className="eyebrow">{t("keycodes.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Keyboard
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("keycodes.tipsTitle")}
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
                    {t(`keycodes.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`keycodes.${textKey}`)}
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
