import { icons } from "lucide-react";
import type { IconEntry } from "@/tools/icons/icon-data";

export const ALL_ICONS: IconEntry[] = Object.entries(icons)
  .map(([name, icon]) => ({
    name,
    icon,
    category: "misc" as const,
    keywords: [],
  }))
  .sort((first, second) => first.name.localeCompare(second.name));
