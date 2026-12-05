import {
  ArrowLeft,
  ArrowUpRight,
  Braces,
  Palette,
  Sparkles,
  Type,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { NotFoundContent } from "@/components/not-found-content";
import {
  getCategory,
  getCategoryTools,
  localize,
  type CategoryIcon,
} from "@/config/tools.config";
import { usePageMeta } from "@/hooks/use-page-meta";

const categoryIcons: Record<CategoryIcon, LucideIcon> = {
  effects: Sparkles,
  color: Palette,
  type: Type,
  code: Braces,
};

export function CategoryPage() {
  const { categoryId } = useParams();
  const { t, i18n } = useTranslation();
  const category = categoryId ? getCategory(categoryId) : undefined;

  usePageMeta({
    title: category
      ? `susa~ — ${localize(category.title, i18n.language)}`
      : "susa~ — 404",
    description: category
      ? localize(category.description, i18n.language)
      : undefined,
    noIndex: !category,
  });

  if (!category) {
    return <NotFoundContent />;
  }

  const Icon = categoryIcons[category.icon];
  const categoryTools = getCategoryTools(category.id);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div aria-hidden="true" className="hero-canvas absolute inset-0" />
        <div className="container-page relative pb-14 pt-10 sm:pb-20 sm:pt-14">
          <Link
            to="/#tools"
            className="group inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft
              className="size-3.5 transition-transform group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            {t("common.allTools")}
          </Link>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {t("category.eyebrow", {
                    index: String(category.index).padStart(2, "0"),
                  })}
                </span>
                <span aria-hidden="true" className="h-px w-10 bg-border" />
                <span className="grid size-8 place-items-center rounded-full border border-border/80 bg-card/70 text-fig">
                  <Icon className="size-4" aria-hidden={true} />
                </span>
              </div>
              <h1 className="mt-5 max-w-[15ch] text-balance text-[clamp(2.4rem,6vw,4.8rem)] font-medium leading-[0.98] tracking-tighter">
                {localize(category.title, i18n.language)}
              </h1>
            </div>
            <p className="max-w-[46ch] text-pretty text-[14px] leading-7 text-muted-foreground">
              {localize(category.description, i18n.language)}
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium tracking-tight">
            {t("category.toolsTitle")}
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {t("common.toolsCount", { count: categoryTools.length })}
          </span>
        </div>

        <div className="mt-6 grid gap-4">
          {categoryTools.map((tool) => (
            <Link
              key={tool.id}
              to={tool.path}
              className="group grid gap-6 rounded-2xl border border-border/85 bg-card p-6 shadow-card transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-fig/20 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:grid-cols-[1fr_auto] sm:items-center sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {tool.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border/80 bg-background/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700/[0.06] px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
                    <span className="size-1 rounded-full bg-current" />
                    {t("common.available")}
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-medium tracking-tight sm:text-3xl">
                  {localize(tool.name, i18n.language)}
                </h3>
                <p className="mt-3 max-w-[62ch] text-[13.5px] leading-6 text-muted-foreground">
                  {localize(tool.description, i18n.language)}
                </p>
              </div>
              <span className="grid size-11 place-items-center rounded-full border border-border/80 text-muted-foreground transition-[color,background-color,border-color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-fig/25 group-hover:bg-fig group-hover:text-fig-foreground">
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        {category.upcoming.length > 0 ? (
          <div className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-xl font-medium tracking-tight">
                {t("category.upcomingTitle")}
              </h2>
              <p className="max-w-[48ch] text-[12px] leading-5 text-muted-foreground">
                {t("category.upcomingNote")}
              </p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {category.upcoming.map((item) => (
                <div
                  key={item.en}
                  className="flex items-center justify-between rounded-xl border border-dashed border-border bg-card/30 px-5 py-4"
                >
                  <span className="text-[13.5px] text-muted-foreground">
                    {localize(item, i18n.language)}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                    {t("common.comingSoon")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-14 flex flex-col gap-4 rounded-2xl border border-border/80 bg-card px-6 py-7 shadow-card sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[15px] font-medium">{t("home.suggestTitle")}</p>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              {t("home.suggestLede")}
            </p>
          </div>
          <Link
            to="/suggest"
            className="group inline-flex items-center gap-2 self-start rounded-lg bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:self-auto"
          >
            {t("home.suggestCta")}
            <ArrowUpRight
              className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>
    </>
  );
}
