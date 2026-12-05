import * as React from "react";
import type { MenuIconHandle } from "lucide-animated";
import { MenuIcon } from "lucide-animated";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/config/tools.config";
import { localize } from "@/config/tools.config";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function MobileMenu() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const location = useLocation();
  const iconRef = React.useRef<MenuIconHandle>(null);
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="rounded-full border border-border/70 md:hidden"
          aria-label={t("common.menu")}
          onFocus={() => {
            if (!shouldReduceMotion) iconRef.current?.startAnimation();
          }}
          onBlur={() => iconRef.current?.stopAnimation()}
        >
          <MenuIcon
            ref={iconRef}
            size={19}
            aria-hidden="true"
            animateOnHover={!shouldReduceMotion}
          />
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t("common.close")} className="md:hidden">
        <div className="flex items-center justify-between pr-10">
          <Logo className="text-[22px]" onClick={() => setOpen(false)} />
          <LanguageSwitch />
        </div>
        <DialogTitle className="sr-only">{t("common.menu")}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("header.menuDescription")}
        </DialogDescription>

        <nav
          aria-label={t("header.navLabel")}
          className="mt-2 flex flex-col border-t border-border/70 pt-2"
        >
          {[
            { to: "/#tools", label: t("header.tools") },
            { to: "/about", label: t("header.about") },
            { to: "/suggest", label: t("header.suggest") },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={cn(
                "flex min-h-12 items-center justify-between border-b border-border/60 py-3 text-base font-medium transition-colors hover:text-fig",
                location.pathname === item.to && "text-fig",
              )}
            >
              {item.label}
              <ArrowUpRight
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
            </Link>
          ))}
        </nav>

        <div className="mt-2">
          <p className="eyebrow mb-3">{t("common.allTools")}</p>
          <div className="grid gap-1.5">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/#category-${category.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
              >
                <span className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {String(category.index).padStart(2, "0")}
                  </span>
                  {localize(category.title, i18n.language)}
                </span>
                <ArrowUpRight
                  className="size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
