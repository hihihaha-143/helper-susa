import * as React from "react";
import type { MoonIconHandle, SunIconHandle } from "lucide-animated";
import { MoonIcon, SunIcon } from "lucide-animated";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const iconRef = React.useRef<MoonIconHandle | SunIconHandle>(null);
  const shouldReduceMotion = useReducedMotion();
  const label = theme === "dark" ? t("common.toLight") : t("common.toDark");

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={toggleTheme}
      onFocus={() => {
        if (!shouldReduceMotion) iconRef.current?.startAnimation();
      }}
      onBlur={() => iconRef.current?.stopAnimation()}
      aria-label={label}
      title={label}
      className="rounded-full border border-transparent hover:border-border/70"
    >
      {theme === "dark" ? (
        <SunIcon
          ref={iconRef as React.Ref<SunIconHandle>}
          size={18}
          aria-hidden="true"
          animateOnHover={!shouldReduceMotion}
        />
      ) : (
        <MoonIcon
          ref={iconRef as React.Ref<MoonIconHandle>}
          size={18}
          aria-hidden="true"
          animateOnHover={!shouldReduceMotion}
        />
      )}
    </Button>
  );
}
