import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { categories, localize } from "@/config/tools.config";

export function NotFoundContent() {
  const { t, i18n } = useTranslation();

  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-canvas absolute inset-0" />
      <div className="container-page relative flex min-h-[68vh] flex-col justify-center py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_380px] lg:items-end">
          <div>
            <p className="eyebrow">{t("notFound.eyebrow")}</p>
            <div className="relative mt-4">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 -top-24 select-none text-[23rem] font-semibold leading-none tracking-[-0.12em] text-fig/[0.045] sm:-top-32 sm:text-[32rem]"
              >
                404
              </span>
              <h1 className="relative max-w-[12ch] text-balance text-[clamp(2.8rem,7vw,6rem)] font-medium leading-[0.92] tracking-tighter">
                {t("notFound.title")}
              </h1>
            </div>
            <p className="mt-7 max-w-[44ch] text-pretty text-[14px] leading-7 text-muted-foreground">
              {t("notFound.text")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/"
                className="group inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-[13px] font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <ArrowLeft
                  className="size-4 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
                {t("notFound.home")}
              </Link>
              <Link
                to="/tools/shadow"
                className="group inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-[13px] font-medium transition-[border-color,transform] hover:-translate-y-0.5 hover:border-fig/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {t("notFound.tool")}
                <ArrowUpRight
                  className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-card">
            <p className="eyebrow">{t("home.categoriesTitle")}</p>
            <ul className="mt-4 divide-y divide-border/60">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/#category-${category.id}`}
                    className="group flex items-center justify-between py-3 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[9px] text-muted-foreground">
                        {String(category.index).padStart(2, "0")}
                      </span>
                      {localize(category.title, i18n.language)}
                    </span>
                    <ArrowUpRight
                      className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
