import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface LanguageSwitchProps {
  className?: string;
}

export function LanguageSwitch({ className }: LanguageSwitchProps) {
  const { i18n, t } = useTranslation();
  const currentLanguage = i18n.language.startsWith("en") ? "en" : "ru";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-border/80 bg-card/50 p-0.5",
        className,
      )}
      role="group"
      aria-label={t("common.language")}
    >
      {(["ru", "en"] as const).map((language) => (
        <button
          key={language}
          type="button"
          onClick={() => void i18n.changeLanguage(language)}
          aria-pressed={currentLanguage === language}
          className={cn(
            "rounded-full px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            currentLanguage === language
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {language}
        </button>
      ))}
    </div>
  );
}
