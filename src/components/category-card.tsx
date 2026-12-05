import * as React from "react";
import type { ArrowRightIconHandle } from "lucide-animated";
import { ArrowRightIcon } from "lucide-animated";
import {
  ArrowUpRight,
  Braces,
  Palette,
  Sparkles,
  Type,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  getCategoryTools,
  localize,
  type Category,
  type CategoryIcon,
} from "@/config/tools.config";
import { cn } from "@/lib/utils";

const categoryIcons: Record<CategoryIcon, LucideIcon> = {
  effects: Sparkles,
  color: Palette,
  type: Type,
  code: Braces,
};

interface CategoryCardProps {
  category: Category;
  index: number;
}

export function CategoryCard({ category, index }: CategoryCardProps) {
  const { t, i18n } = useTranslation();
  const Icon = categoryIcons[category.icon];
  const toolList = getCategoryTools(category.id);
  const arrowRef = React.useRef<ArrowRightIconHandle>(null);
  const shouldReduceMotion = useReducedMotion();
  const startArrowAnimation = () => {
    if (!shouldReduceMotion) arrowRef.current?.startAnimation();
  };
  const stopArrowAnimation = () => {
    arrowRef.current?.stopAnimation();
  };

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: index * 0.055,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/85 bg-card p-6 shadow-card transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-fig/20 hover:shadow-card-hover sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full bg-fig/[0.045] blur-2xl transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="relative flex items-start justify-between">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {String(category.index).padStart(2, "0")}
        </span>
        <span className="grid size-10 place-items-center rounded-full border border-border/80 bg-background/60 text-fig transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 motion-reduce:transform-none">
          <Icon className="size-[18px]" aria-hidden={true} />
        </span>
      </div>

      <div className="relative mt-7 flex-1">
        <h3 className="text-[22px] font-medium leading-tight tracking-tight text-foreground sm:text-2xl">
          <Link
            to={`/category/${category.id}`}
            className="rounded-sm after:absolute after:inset-0 after:z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
          >
            {localize(category.title, i18n.language)}
          </Link>
        </h3>
        <p className="mt-2.5 max-w-[38ch] text-[13.5px] leading-6 text-muted-foreground">
          {localize(category.description, i18n.language)}
        </p>

        {toolList.length > 0 ? (
          <div className="relative z-10 mt-6 space-y-2">
            {toolList.map((tool) => (
              <Link
                key={tool.id}
                to={tool.path}
                onMouseEnter={startArrowAnimation}
                onMouseLeave={stopArrowAnimation}
                onFocus={startArrowAnimation}
                onBlur={stopArrowAnimation}
                className="flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-background/50 px-3.5 py-3 text-[13px] font-medium text-foreground transition-colors hover:border-fig/20 hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="size-1.5 shrink-0 rounded-full bg-fig" />
                  <span className="truncate">
                    {localize(tool.name, i18n.language)}
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <div className="relative z-10 mt-7 flex items-end justify-between gap-4 border-t border-border/60 pt-4">
        <div className="min-w-0">
          {toolList.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              <span className="size-1 rounded-full bg-current" />
              {t("home.availableNow")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
              <span className="size-1 rounded-full bg-current" />
              {t("common.comingSoon")}
            </span>
          )}
          {category.upcoming.length > 0 ? (
            <p className="mt-1.5 truncate text-[11px] text-muted-foreground">
              {t("home.nextInLine")}:{" "}
              {category.upcoming
                .slice(0, 2)
                .map((item) => localize(item, i18n.language))
                .join(", ")}
            </p>
          ) : null}
        </div>
        <Link
          to={`/category/${category.id}`}
          aria-label={`${t("home.openCategory")}: ${localize(category.title, i18n.language)}`}
          className="grid size-8 shrink-0 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:border-fig/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          onMouseEnter={startArrowAnimation}
          onMouseLeave={stopArrowAnimation}
          onFocus={startArrowAnimation}
          onBlur={stopArrowAnimation}
        >
          <ArrowRightIcon
            ref={arrowRef}
            size={16}
            aria-hidden="true"
            animateOnHover={!shouldReduceMotion}
            className={cn("transition-transform group-hover:translate-x-0.5")}
          />
        </Link>
      </div>
    </motion.article>
  );
}
