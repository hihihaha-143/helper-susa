import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { tools } from "@/config/tools.config";
import { usePageMeta } from "@/hooks/use-page-meta";

const principles = [
  { key: "p1", number: "01" },
  { key: "p2", number: "02" },
  { key: "p3", number: "03" },
] as const;

const stack = [
  "React 18",
  "TypeScript · strict",
  "Vite",
  "Tailwind CSS",
  "shadcn/ui",
  "Radix UI",
  "Framer Motion",
  "lucide-animated",
  "i18next",
  "Netlify",
];

export function AboutPage() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("about.metaTitle")}`,
    description: t("about.metaDescription"),
  });

  const titleParts = t("about.title").split(". ");

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div aria-hidden="true" className="hero-canvas absolute inset-0" />
        <div className="container-page relative py-16 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_340px] lg:items-end">
            <div>
              <p className="eyebrow">{t("about.eyebrow")}</p>
              <h1 className="mt-6 max-w-[12ch] text-balance text-[clamp(2.8rem,7.2vw,6rem)] font-medium leading-[0.92] tracking-tighter">
                {titleParts[0]}.{" "}
                {titleParts[1] ? (
                  <span className="mt-1 block text-muted-foreground">
                    {titleParts[1]}
                  </span>
                ) : null}
              </h1>
              <p className="mt-8 max-w-[56ch] text-pretty text-[15px] leading-7 text-muted-foreground sm:text-base">
                {t("about.lede")}
              </p>
            </div>

            <div className="relative rounded-2xl border border-border/80 bg-card/70 p-6 shadow-card backdrop-blur">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                  index
                </span>
                <Sparkles className="size-4 text-fig-soft" aria-hidden="true" />
              </div>
              <dl className="mt-8 space-y-4">
                {[
                  {
                    label: "tools",
                    value: String(tools.length).padStart(2, "0"),
                  },
                  { label: "languages", value: "02" },
                  { label: "backend", value: "00" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-baseline justify-between border-b border-border/60 pb-3 last:border-0 last:pb-0"
                  >
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {item.label}
                    </dt>
                    <dd className="text-2xl font-medium tracking-tight">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-[11px] leading-5 text-muted-foreground">
                {t("footer.note")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[200px_1fr] lg:gap-16">
          <div>
            <p className="eyebrow">{t("about.storyEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              01 / 03
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("about.storyTitle")}
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <p className="prose-susa">{t("about.storyP1")}</p>
              <p className="prose-susa">{t("about.storyP2")}</p>
            </div>
            <figure className="relative mt-12 overflow-hidden rounded-2xl bg-fig px-6 py-10 text-fig-foreground sm:px-12 sm:py-14">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-3 -top-20 select-none text-[16rem] font-semibold leading-none text-fig-foreground/[0.07]"
              >
                ~
              </span>
              <blockquote className="relative max-w-[24ch] text-balance text-[clamp(1.45rem,3vw,2.25rem)] font-medium leading-[1.15] tracking-tight">
                “{t("about.quote")}”
              </blockquote>
              <figcaption className="relative mt-6 font-mono text-[9px] uppercase tracking-[0.18em] text-fig-foreground/85">
                {t("about.quoteSource")}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-muted/25">
        <div className="container-page py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[200px_1fr] lg:gap-16">
            <div>
              <p className="eyebrow">{t("about.principlesEyebrow")}</p>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                02 / 03
              </p>
            </div>
            <div>
              <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
                {t("about.principlesTitle")}
              </h2>
              <div className="mt-8 divide-y divide-border/70 border-t border-border/70">
                {principles.map((principle) => (
                  <div
                    key={principle.key}
                    className="grid gap-3 py-7 sm:grid-cols-[72px_1fr_1.2fr] sm:items-baseline sm:gap-8"
                  >
                    <span className="font-mono text-[10px] tracking-widest text-muted-foreground">
                      {principle.number}
                    </span>
                    <h3 className="text-lg font-medium tracking-tight">
                      {t(`about.${principle.key}Title`)}
                    </h3>
                    <p className="max-w-[46ch] text-[13.5px] leading-6 text-muted-foreground">
                      {t(`about.${principle.key}Text`)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[200px_1fr] lg:gap-16">
          <div>
            <p className="eyebrow">{t("about.stackEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              03 / 03
            </p>
          </div>
          <div>
            <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-start">
              <div>
                <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
                  {t("about.stackTitle")}
                </h2>
                <p className="prose-susa mt-6 max-w-[50ch]">
                  {t("about.stackText")}
                </p>
              </div>
              <ul className="flex flex-wrap gap-2">
                {stack.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-border/80 bg-card px-3 py-1.5 font-mono text-[9px] uppercase tracking-wide text-muted-foreground"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-card">
                <p className="eyebrow">{t("about.ctaTitle")}</p>
                <p className="mt-3 max-w-[30ch] text-[14px] leading-6 text-muted-foreground">
                  {t("about.ctaText")}
                </p>
                <Link
                  to="/suggest"
                  className="group mt-6 inline-flex items-center gap-2 text-[13px] font-medium text-foreground"
                >
                  {t("about.suggest")}
                  <ArrowUpRight
                    className="size-4 text-fig-soft transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
              <Link
                to="/tools/shadow"
                className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-card transition-[border-color,box-shadow] hover:border-fig/20 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span className="eyebrow">{t("home.availableNow")}</span>
                <span className="mt-10 flex items-end justify-between gap-4">
                  <span className="text-xl font-medium tracking-tight">
                    {t("shadow.title")}
                  </span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-border/80 transition-colors group-hover:border-fig group-hover:bg-fig group-hover:text-fig-foreground">
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
