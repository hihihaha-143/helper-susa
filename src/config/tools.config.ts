export type Locale = "ru" | "en";

export type LocalizedText = Record<Locale, string>;

export type CategoryIcon = "effects" | "color" | "type" | "code";

export type ToolId = "shadow" | "contrast" | "type-scale" | "css-variables";
export type CategoryId = "effects" | "color" | "type" | "code";

export interface Category {
  id: CategoryId;
  /** Rendered in this exact order — never sorted at runtime. */
  index: number;
  title: LocalizedText;
  description: LocalizedText;
  icon: CategoryIcon;
  keywords: LocalizedText[];
  upcoming: LocalizedText[];
}

export interface Tool {
  id: ToolId;
  categoryId: CategoryId;
  name: LocalizedText;
  description: LocalizedText;
  tags: string[];
  keywords: LocalizedText[];
  path: string;
  componentPath: string;
  status: "available";
}

/**
 * Categories are declared in presentation order on purpose. There is no
 * "popular" or "recent" sorting anywhere in the app.
 */
export const categories: Category[] = [
  {
    id: "effects",
    index: 1,
    title: { ru: "Эффекты и глубина", en: "Effects & depth" },
    description: {
      ru: "Тени, градиенты и фильтры, которые делают интерфейс осязаемым — без визуального шума.",
      en: "Shadows, gradients and filters that make an interface feel tangible — without visual noise.",
    },
    icon: "effects",
    keywords: [
      {
        ru: "тень тени теней эффект глубина",
        en: "shadow shadows effect depth",
      },
      { ru: "градиент фильтр", en: "gradient filter" },
    ],
    upcoming: [
      { ru: "Генератор градиентов", en: "Gradient generator" },
      { ru: "Редактор фильтров", en: "Filter editor" },
    ],
  },
  {
    id: "color",
    index: 2,
    title: { ru: "Цвет и контраст", en: "Color & contrast" },
    description: {
      ru: "Палитры, прозрачность и проверка контраста по WCAG — чтобы решения были не только красивыми.",
      en: "Palettes, alpha and WCAG contrast checks — so decisions are not only beautiful.",
    },
    icon: "color",
    keywords: [
      {
        ru: "цвет палитра контраст прозрачность",
        en: "color palette contrast alpha",
      },
      { ru: "wcag доступность", en: "wcag accessibility" },
    ],
    upcoming: [{ ru: "Генератор палитры", en: "Palette generator" }],
  },
  {
    id: "type",
    index: 3,
    title: { ru: "Типографика", en: "Typography" },
    description: {
      ru: "Ритм, масштаб и межстрочные интервалы. Инструменты для текста, который хочется читать.",
      en: "Rhythm, scale and line heights. Tools for text that people want to read.",
    },
    icon: "type",
    keywords: [
      {
        ru: "шрифт текст типографика масштаб",
        en: "font text typography scale",
      },
      { ru: "интерлиньяж ритм", en: "line-height rhythm" },
    ],
    upcoming: [{ ru: "Ритм строк", en: "Line rhythm" }],
  },
  {
    id: "code",
    index: 4,
    title: { ru: "Код и экспорт", en: "Code & export" },
    description: {
      ru: "Готовые CSS-переменные, фрагменты конфигов и аккуратные сниппеты без лишних абстракций.",
      en: "Ready-to-use CSS variables, config fragments and tidy snippets without needless abstraction.",
    },
    icon: "code",
    keywords: [
      {
        ru: "код экспорт css переменные конфиг",
        en: "code export css variables config",
      },
      { ru: "tailwind сниппет", en: "tailwind snippet" },
    ],
    upcoming: [{ ru: "Конфиг Tailwind", en: "Tailwind config" }],
  },
];

export const tools: Tool[] = [
  {
    id: "shadow",
    categoryId: "effects",
    name: { ru: "Генератор теней", en: "Shadow generator" },
    description: {
      ru: "Многослойные box-shadow с живым превью, пресетами и экспортом в CSS, Tailwind и переменные.",
      en: "Multi-layer box-shadows with a live preview, presets and export to CSS, Tailwind and variables.",
    },
    tags: ["CSS", "box-shadow", "Tailwind", "a11y"],
    keywords: [
      {
        ru: "тень тени теней box-shadow тени пресет elevation focus ring",
        en: "shadow shadows box-shadow elevation focus ring preset",
      },
      { ru: "глубина объём подсветка", en: "depth glow inset" },
    ],
    path: "/tools/shadow",
    componentPath: "src/tools/shadow/ShadowGenerator.tsx",
    status: "available",
  },
  {
    id: "contrast",
    categoryId: "color",
    name: { ru: "Проверка контраста", en: "Contrast checker" },
    description: {
      ru: "Проверяет контраст текста и фона по WCAG 2.2 и предлагает ближайшие читаемые оттенки, если пары не хватает.",
      en: "Checks text and background contrast against WCAG 2.2 and suggests the nearest readable shades when the pair falls short.",
    },
    tags: ["WCAG 2.2", "AA / AAA", "color", "a11y"],
    keywords: [
      {
        ru: "контраст цвет текста фон wcag aa aaa доступность проверка",
        en: "contrast text color background wcag aa aaa accessibility checker",
      },
      {
        ru: "коэффициент контраста читаемость оттенки",
        en: "contrast ratio readability shades",
      },
    ],
    path: "/tools/contrast",
    componentPath: "src/tools/contrast/ContrastChecker.tsx",
    status: "available",
  },
  {
    id: "type-scale",
    categoryId: "type",
    name: { ru: "Типографическая шкала", en: "Type scale" },
    description: {
      ru: "Модульная шкала с плавными clamp()-размерами, настройкой интерлиньяжа и экспортом в CSS и Tailwind.",
      en: "A modular type scale with fluid clamp() sizes, line-height controls and CSS / Tailwind export.",
    },
    tags: ["Typography", "clamp()", "CSS", "a11y"],
    keywords: [
      {
        ru: "типографика шкала размер шрифта кегль интерлиньяж fluid clamp",
        en: "typography scale font size type scale line-height fluid clamp",
      },
      {
        ru: "заголовки модульная шкала читаемость",
        en: "headings modular scale readability",
      },
    ],
    path: "/tools/type-scale",
    componentPath: "src/tools/type-scale/TypeScaleGenerator.tsx",
    status: "available",
  },
  {
    id: "css-variables",
    categoryId: "code",
    name: { ru: "Генератор CSS-переменных", en: "CSS variable generator" },
    description: {
      ru: "Живой редактор дизайн-токенов: цвета, отступы и радиусы с экспортом в CSS, Tailwind и JSON.",
      en: "A live design token editor for colors, spacing and radii with CSS, Tailwind and JSON export.",
    },
    tags: ["Design tokens", "CSS", "Tailwind", "JSON"],
    keywords: [
      {
        ru: "css переменные токены дизайн система цвет отступ радиус tailwind json",
        en: "css variables design tokens system color spacing radius tailwind json",
      },
      {
        ru: "генератор конфиг тема экспорт",
        en: "generator config theme export",
      },
    ],
    path: "/tools/css-variables",
    componentPath: "src/tools/css-variables/CssVariablesGenerator.tsx",
    status: "available",
  },
];

export function getCategory(id: string): Category | undefined {
  return categories.find((category) => category.id === id);
}

export function getTool(id: string): Tool | undefined {
  return tools.find((tool) => tool.id === id);
}

export function getCategoryTools(categoryId: CategoryId): Tool[] {
  return tools.filter((tool) => tool.categoryId === categoryId);
}

export function localize(text: LocalizedText, language: string): string {
  return language.startsWith("ru") ? text.ru : text.en;
}
