import * as React from "react";
import type { SparklesIconHandle } from "lucide-animated";
import { SparklesIcon } from "lucide-animated";
import { ArrowUpRight, MoveDown } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { CategoryCard } from "@/components/category-card";
import { SiteSearch } from "@/components/site-search";
import { categories, tools } from "@/config/tools.config";
import { usePageMeta } from "@/hooks/use-page-meta";

function HeroArt() {
  const shouldReduceMotion = useReducedMotion();
  const { t } = useTranslation();

  return (
    <div
      className="relative hidden min-h-[390px] items-center justify-center lg:flex"
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-[32px] border border-border/50 bg-card/30" />
      <div className="hero-art-grid absolute inset-0 rounded-[32px]" />
      <p className="absolute left-5 top-5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
        preview / 02
      </p>
      <p className="absolute right-5 top-5 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
        <span className="size-1.5 rounded-full bg-emerald-700 dark:bg-emerald-400" />
        live
      </p>

      <motion.div
        className="relative z-10 w-[280px]"
        animate={shouldReduceMotion ? { y: 0 } : { y: [0, -7, 0] }}
        transition={{
          duration: 7,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      >
        <div className="relative">
          <div className="absolute -left-4 top-8 h-full w-full rotate-[-5deg] rounded-2xl border border-border/60 bg-background/60" />
          <div className="relative rotate-[-2deg] rounded-2xl border border-border/80 bg-card p-6 shadow-[0_2px_4px_rgba(59,31,58,0.05),0_30px_60px_-24px_rgba(59,31,58,0.38)] dark:shadow-[0_2px_4px_rgba(0,0,0,0.25),0_30px_60px_-24px_rgba(0,0,0,0.7)]">
            <div className="flex items-center justify-between">
              <span className="text-[19px] font-semibold tracking-[-0.07em]">
                susa<span className="text-fig-soft">~</span>
              </span>
              <span className="rounded-full border border-border/70 px-2 py-1 font-mono text-[8px] uppercase tracking-widest text-muted-foreground">
                specimen
              </span>
            </div>
            <div className="mt-12 space-y-2.5">
              <div className="h-2 w-4/5 rounded-full bg-foreground/85" />
              <div className="h-2 w-3/5 rounded-full bg-foreground/25" />
              <div className="h-2 w-2/3 rounded-full bg-foreground/15" />
            </div>
            <div className="mt-8 flex items-center justify-between border-t border-border/60 pt-4">
              <span className="font-mono text-[8px] uppercase tracking-widest text-muted-foreground">
                {t("shadow.previewCardMeta")}
              </span>
              <span className="grid size-6 place-items-center rounded-full bg-fig text-[9px] text-fig-foreground">
                ↗
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="absolute bottom-7 left-5 z-10 rounded-lg border border-border/80 bg-card/95 px-3 py-2 font-mono text-[9px] tracking-tight text-muted-foreground shadow-sm backdrop-blur">
        0 30px 60px -24px
      </div>
      <div className="absolute bottom-[4.5rem] right-5 z-10 rounded-lg border border-border/80 bg-card/95 px-3 py-2 font-mono text-[9px] tracking-tight text-muted-foreground shadow-sm backdrop-blur">
        layer 02 <span className="text-fig-soft">/</span> 02
      </div>
    </div>
  );
}

export function HomePage() {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const sparkleRef = React.useRef<SparklesIconHandle>(null);

  usePageMeta({
    title: `susa~ — ${t("home.metaTitle")}`,
    description: t("home.metaDescription"),
  });

  return (
    <>
      <section className="relative border-b border-border/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="hero-canvas absolute inset-0" />
          <div className="absolute -right-[8vw] top-[10%] select-none text-[38vw] font-semibold leading-none tracking-[-0.1em] text-fig/[0.032] lg:text-[28vw]">
            ~
          </div>
        </div>

        <div className="container-page relative pb-14 pt-16 sm:pb-20 sm:pt-24 lg:pb-24 lg:pt-28">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-end xl:gap-20">
            <div>
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-3"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/60 py-1.5 pl-2.5 pr-3.5">
                  <SparklesIcon
                    ref={sparkleRef}
                    size={13}
                    aria-hidden="true"
                    className="text-fig-soft"
                    animateOnHover={false}
                  />
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                    {t("home.eyebrow")}
                  </span>
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                  01 / 2026
                </span>
              </motion.div>

              <h1 className="mt-8 max-w-[13ch] text-balance text-[clamp(2.7rem,7.2vw,5.6rem)] font-medium leading-[0.98] tracking-tighter text-foreground">
                <span className="block">{t("home.titleLead")}</span>{" "}
                <span className="mt-1 block text-muted-foreground">
                  {t("home.titleTail")}
                </span>
              </h1>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mt-7 max-w-[52ch] text-pretty text-[15px] leading-7 text-muted-foreground sm:text-base"
              >
                {t("home.lede")}
              </motion.p>

              <div className="mt-8">
                <SiteSearch />
              </div>
            </div>

            <HeroArt />
          </div>

          <div className="mt-16 flex items-center justify-between border-t border-border/60 pt-4 sm:mt-20">
            <Link
              to="/#tools"
              className="group inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
            >
              <MoveDown
                className="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
              {t("home.categoriesEyebrow")}
            </Link>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              CSS · Tailwind · a11y
            </span>
          </div>
        </div>
      </section>

      <section id="tools" className="scroll-mt-24">
        <div className="container-page py-16 sm:py-24">
          <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <p className="eyebrow">{t("home.categoriesEyebrow")}</p>
              <h2 className="mt-3 text-[clamp(2rem,4.4vw,3.25rem)] font-medium leading-none tracking-tighter">
                {t("home.categoriesTitle")}
              </h2>
            </div>
            <p className="max-w-[38ch] text-pretty text-[13.5px] leading-6 text-muted-foreground sm:text-right">
              {t("home.categoriesLede")}
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id}
                category={category}
                index={index}
              />
            ))}
          </div>

          <div className="relative mt-5 overflow-hidden rounded-2xl bg-fig px-6 py-8 text-fig-foreground sm:px-10 sm:py-10">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -top-16 select-none text-[15rem] font-semibold leading-none tracking-tighter text-fig-foreground/[0.07]"
            >
              ~
            </span>
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-fig-foreground/80">
                  {t("home.suggestEyebrow")}
                </p>
                <h2 className="mt-3 text-balance text-[clamp(1.65rem,3vw,2.4rem)] font-medium leading-[1.08] tracking-tight">
                  {t("home.suggestTitle")}
                </h2>
                <p className="mt-3 max-w-[46ch] text-[13.5px] leading-6 opacity-75">
                  {t("home.suggestLede")}
                </p>
              </div>
              <Link
                to="/suggest"
                className="group inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-fig-foreground px-5 py-3 text-[13px] font-medium text-fig transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fig-foreground focus-visible:ring-offset-4 focus-visible:ring-offset-fig sm:self-auto"
              >
                {t("home.suggestCta")}
                <ArrowUpRight
                  className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono uppercase tracking-wider">
              {t("common.toolsCount", { count: tools.length })}
              <span className="mx-2 opacity-40">/</span>
              {String(categories.length).padStart(2, "0")}{" "}
              {t("home.categoriesTitle").toLocaleLowerCase(i18n.language)}
            </p>
            <p>{t("home.keyboardHint")}</p>
          </div>
        </div>
      </section>
    </>
  );
}
