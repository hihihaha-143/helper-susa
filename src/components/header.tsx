import { Link, NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const navLinkClass =
  "relative py-1 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-foreground after:transition-[width] after:duration-300 hover:after:w-full";

export function Header() {
  const { t } = useTranslation();
  const location = useLocation();
  const toolsActive =
    location.pathname === "/" ||
    location.pathname.startsWith("/tools") ||
    location.pathname.startsWith("/category");

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo className="text-[23px]" />
          <nav
            className="hidden items-center gap-7 md:flex"
            aria-label={t("header.navLabel")}
          >
            <Link
              to="/#tools"
              className={cn(navLinkClass, toolsActive && "text-foreground")}
              aria-current={toolsActive ? "location" : undefined}
            >
              {t("header.tools")}
            </Link>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                cn(navLinkClass, isActive && "text-foreground")
              }
            >
              {t("header.about")}
            </NavLink>
            <NavLink
              to="/suggest"
              className={({ isActive }) =>
                cn(navLinkClass, isActive && "text-foreground")
              }
            >
              {t("header.suggest")}
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <LanguageSwitch className="hidden xs:inline-flex sm:inline-flex" />
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
