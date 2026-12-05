import * as React from "react";
import type { GithubIconHandle } from "lucide-animated";
import { GithubIcon } from "lucide-animated";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { categories, localize } from "@/config/tools.config";
import { Logo } from "@/components/logo";

export function Footer() {
  const { t, i18n } = useTranslation();
  const githubRef = React.useRef<GithubIconHandle>(null);
  const shouldReduceMotion = useReducedMotion();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border/70">
      <div className="container-page pb-8 pt-12 sm:pt-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo className="text-[30px]" />
            <p className="mt-4 max-w-[34ch] text-[14px] leading-6 text-muted-foreground">
              {t("footer.tagline")}
            </p>
            <p className="mt-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-600/50 motion-reduce:animate-none" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-700 dark:bg-emerald-400" />
              </span>
              {t("footer.built")}
            </p>
          </div>

          <div>
            <p className="eyebrow">{t("footer.navTitle")}</p>
            <ul className="mt-4 space-y-2.5">
              {[
                { to: "/#tools", label: t("header.tools") },
                { to: "/about", label: t("header.about") },
                { to: "/suggest", label: t("header.suggest") },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="link-underline text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow">{t("footer.metaTitle")}</p>
            <ul className="mt-4 space-y-2.5">
              {categories.slice(0, 3).map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/#category-${category.id}`}
                    className="link-underline text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {localize(category.title, i18n.language)}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://github.com/hihihaha-143/helper-susa"
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  onMouseEnter={() => {
                    if (!shouldReduceMotion)
                      githubRef.current?.startAnimation();
                  }}
                  onMouseLeave={() => githubRef.current?.stopAnimation()}
                  onFocus={() => {
                    if (!shouldReduceMotion)
                      githubRef.current?.startAnimation();
                  }}
                  onBlur={() => githubRef.current?.stopAnimation()}
                >
                  <GithubIcon
                    ref={githubRef}
                    size={14}
                    aria-hidden="true"
                    animateOnHover={!shouldReduceMotion}
                  />
                  {t("footer.github")}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border/60 pt-5 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{t("footer.rights", { year })}</p>
          <p className="font-mono uppercase tracking-wider">
            {t("footer.stack")}
          </p>
        </div>

        <div aria-hidden="true" className="footer-wordmark mt-9" />
      </div>
    </footer>
  );
}
