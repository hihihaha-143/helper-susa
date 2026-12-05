export type Locale = "ru" | "en";

export type LocalizedText = Record<Locale, string>;

export type CategoryIcon =
  "effects" | "color" | "type" | "layout" | "motion" | "icons" | "code";

export type ToolId =
  | "shadow"
  | "gradient"
  | "triangle"
  | "contrast"
  | "palette"
  | "shades"
  | "mobile-palette"
  | "type-scale"
  | "grid"
  | "easing"
  | "icons"
  | "css-variables"
  | "keycodes"
  | "fake-data"
  | "html-symbols";
export type CategoryId =
  "effects" | "color" | "type" | "layout" | "motion" | "icons" | "code";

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
    upcoming: [{ ru: "Редактор фильтров", en: "Filter editor" }],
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
    upcoming: [
      { ru: "Симулятор цветовой слепоты", en: "Color blindness simulator" },
    ],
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
    id: "layout",
    index: 4,
    title: { ru: "Сетки и раскладка", en: "Layout & grids" },
    description: {
      ru: "Колонки, gap и адаптивные сетки без магии. Настройте раскладку и заберите готовый код.",
      en: "Columns, gaps and responsive grids without magic. Tune a layout and take the code with you.",
    },
    icon: "layout",
    keywords: [
      {
        ru: "сетка grid колонки раскладка layout отступы gap",
        en: "grid columns layout gap spacing",
      },
      { ru: "адаптивность карточки", en: "responsive cards" },
    ],
    upcoming: [{ ru: "Masonry-раскладка", en: "Masonry layout" }],
  },
  {
    id: "motion",
    index: 5,
    title: { ru: "Движение", en: "Motion" },
    description: {
      ru: "Кривые ускорения, длительность и живой предпросмотр — чтобы анимация ощущалась уместно.",
      en: "Easing curves, duration and live previews — so motion feels right, not decorative.",
    },
    icon: "motion",
    keywords: [
      {
        ru: "анимация движение easing cubic-bezier кривая transition",
        en: "animation motion easing cubic-bezier curve transition",
      },
      { ru: "тайминг длительность", en: "timing duration" },
    ],
    upcoming: [{ ru: "Stagger-анимации", en: "Stagger animations" }],
  },
  {
    id: "icons",
    index: 6,
    title: { ru: "Иконки и ассеты", en: "Icons & assets" },
    description: {
      ru: "Поиск по библиотеке иконок и быстрый экспорт в JSX или SVG — без копирования лишнего.",
      en: "Search a curated icon library and export JSX or SVG without copying extra markup.",
    },
    icon: "icons",
    keywords: [
      {
        ru: "иконки icons svg lucide библиотека поиск",
        en: "icons svg lucide library search",
      },
      { ru: "копировать jsx", en: "copy jsx" },
    ],
    upcoming: [{ ru: "Другие библиотеки", en: "More libraries" }],
  },
  {
    id: "code",
    index: 7,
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
    id: "gradient",
    categoryId: "effects",
    name: { ru: "Генератор градиентов", en: "Gradient generator" },
    description: {
      ru: "Линейные, радиальные, конические и mesh-градиенты с настройкой цветов и экспортом в CSS и Tailwind.",
      en: "Linear, radial, conic and mesh gradients with color controls and CSS / Tailwind export.",
    },
    tags: ["Gradient", "Mesh", "CSS", "Tailwind"],
    keywords: [
      {
        ru: "градиент gradient linear radial conic mesh сетка цвет переход фон",
        en: "gradient linear radial conic mesh color transition background",
      },
      {
        ru: "css градиент генератор",
        en: "css gradient generator",
      },
    ],
    path: "/tools/gradient",
    componentPath: "src/tools/gradient/GradientGenerator.tsx",
    status: "available",
  },
  {
    id: "triangle",
    categoryId: "effects",
    name: { ru: "Генератор треугольников", en: "Triangle generator" },
    description: {
      ru: "CSS-треугольники через border: направление, размер, цвет и поворот с экспортом в CSS, SCSS и JSS.",
      en: "CSS border triangles with direction, size, color and rotation, exported to CSS, SCSS and JSS.",
    },
    tags: ["CSS", "border", "triangle", "SCSS"],
    keywords: [
      {
        ru: "треугольник triangle css border стрелка уголок tooltip",
        en: "triangle css border arrow corner tooltip",
      },
      {
        ru: "генератор треугольника css",
        en: "css triangle generator",
      },
    ],
    path: "/tools/triangle",
    componentPath: "src/tools/triangle/TriangleGenerator.tsx",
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
    id: "palette",
    categoryId: "color",
    name: { ru: "Палитра", en: "Palette helper" },
    description: {
      ru: "Соберите палитру из базового цвета: оттенки, аналоги, комплементарные и триады с экспортом.",
      en: "Build a palette from a base color: shades, analogous, complementary and triadic schemes with export.",
    },
    tags: ["Color", "Palette", "CSS", "Tailwind"],
    keywords: [
      {
        ru: "палитра цвета оттенки гармония комплементарные триада hex hsl",
        en: "palette color shades harmony complementary triadic hex hsl",
      },
      {
        ru: "генератор палитры дизайн система",
        en: "palette generator design system",
      },
    ],
    path: "/tools/palette",
    componentPath: "src/tools/palette/PaletteGenerator.tsx",
    status: "available",
  },
  {
    id: "shades",
    categoryId: "color",
    name: { ru: "Генератор оттенков", en: "Shade scale" },
    description: {
      ru: "Шкала 50–900 из базового цвета: десять оттенков, контраст и экспорт в CSS, Tailwind и JSON.",
      en: "A 50–900 shade scale from a base color: ten shades, contrast and CSS, Tailwind and JSON export.",
    },
    tags: ["Color", "Shades", "CSS", "Tailwind"],
    keywords: [
      {
        ru: "оттенки цвета шкала 50 900 палитра тона hex",
        en: "color shades scale 50 900 palette tints",
      },
      {
        ru: "генератор оттенков",
        en: "shade generator",
      },
    ],
    path: "/tools/shades",
    componentPath: "src/tools/shades/ShadeGenerator.tsx",
    status: "available",
  },
  {
    id: "mobile-palette",
    categoryId: "color",
    name: { ru: "Мобильная палитра", en: "Mobile palette" },
    description: {
      ru: "Соберите палитру мобильного приложения и посмотрите её на живом экране в светлой и тёмной теме.",
      en: "Build a mobile app palette and see it on a live screen in light and dark themes.",
    },
    tags: ["Mobile", "Palette", "UI", "Dark mode"],
    keywords: [
      {
        ru: "мобильная палитра приложение ui цвета тема светлая тёмная экран",
        en: "mobile palette app ui colors theme light dark screen",
      },
      {
        ru: "палитра для мобильного приложения",
        en: "mobile app color palette",
      },
    ],
    path: "/tools/mobile-palette",
    componentPath: "src/tools/mobile-palette/MobilePaletteGenerator.tsx",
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
    id: "grid",
    categoryId: "layout",
    name: { ru: "Генератор сеток", en: "Grid generator" },
    description: {
      ru: "Настраивайте колонки, gap и адаптивное поведение CSS Grid и забирайте готовый CSS или Tailwind.",
      en: "Tune columns, gaps and responsive CSS Grid behavior, then export ready CSS or Tailwind.",
    },
    tags: ["CSS Grid", "Layout", "Responsive", "Tailwind"],
    keywords: [
      {
        ru: "сетка grid колонки gap раскладка layout адаптив карточки",
        en: "grid columns gap layout responsive cards",
      },
      {
        ru: "css grid генератор",
        en: "css grid generator",
      },
    ],
    path: "/tools/grid",
    componentPath: "src/tools/grid/GridGenerator.tsx",
    status: "available",
  },
  {
    id: "easing",
    categoryId: "motion",
    name: { ru: "Редактор анимаций", en: "Easing editor" },
    description: {
      ru: "Кривая cubic-bezier, длительность и живой предпросмотр — с экспортом в CSS и Tailwind.",
      en: "A cubic-bezier curve, duration and live preview with CSS and Tailwind export.",
    },
    tags: ["cubic-bezier", "CSS", "Motion", "Preview"],
    keywords: [
      {
        ru: "анимация easing cubic-bezier кривая transition движение тайминг",
        en: "animation easing cubic-bezier curve transition motion timing",
      },
      {
        ru: "предпросмотр анимации css",
        en: "animation preview css",
      },
    ],
    path: "/tools/easing",
    componentPath: "src/tools/easing/EasingEditor.tsx",
    status: "available",
  },
  {
    id: "icons",
    categoryId: "icons",
    name: { ru: "Библиотека иконок", en: "Icon library" },
    description: {
      ru: "Поиск по библиотеке Lucide с быстрым копированием в JSX, SVG и импорт.",
      en: "Search the Lucide library and copy icons as JSX, SVG or an import.",
    },
    tags: ["Lucide", "SVG", "JSX", "Search"],
    keywords: [
      {
        ru: "иконки icons svg lucide библиотека поиск копировать jsx",
        en: "icons svg lucide library search copy jsx",
      },
      {
        ru: "иконки для интерфейса",
        en: "interface icons",
      },
    ],
    path: "/tools/icons",
    componentPath: "src/tools/icons/IconLibrary.tsx",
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
  {
    id: "keycodes",
    categoryId: "code",
    name: { ru: "Инспектор клавиатуры", en: "Keyboard inspector" },
    description: {
      ru: "Показывает key, code, keyCode и модификаторы нажатой клавиши и генерирует готовый обработчик.",
      en: "Shows key, code, keyCode and modifiers for a pressed key and generates a ready event handler.",
    },
    tags: ["Keyboard", "Events", "JavaScript", "a11y"],
    keywords: [
      {
        ru: "клавиатура keycode key code events событие клавиши горячие клавиши",
        en: "keyboard keycode key code events keydown hotkeys shortcuts",
      },
      {
        ru: "инспектор клавиш javascript",
        en: "key inspector javascript",
      },
    ],
    path: "/tools/keycodes",
    componentPath: "src/tools/keycodes/KeyboardInspector.tsx",
    status: "available",
  },
  {
    id: "fake-data",
    categoryId: "code",
    name: { ru: "Генератор данных", en: "Fake data generator" },
    description: {
      ru: "Реалистичные тестовые записи с выбором полей, количества и seed: JSON и CSV для разработки.",
      en: "Realistic test records with field selection, row count and seed: JSON and CSV for development.",
    },
    tags: ["Fake data", "JSON", "CSV", "Testing"],
    keywords: [
      {
        ru: "фейковые данные тестовые записи люди имена email json csv seed",
        en: "fake data test records names email json csv seed",
      },
      {
        ru: "генератор данных для тестов",
        en: "test data generator",
      },
    ],
    path: "/tools/fake-data",
    componentPath: "src/tools/fake-data/FakeDataGenerator.tsx",
    status: "available",
  },
  {
    id: "html-symbols",
    categoryId: "code",
    name: { ru: "HTML-символы", en: "HTML symbols" },
    description: {
      ru: "Поиск символов и HTML-сущностей с копированием в HTML, CSS и JavaScript.",
      en: "Search symbols and HTML entities and copy them as HTML, CSS or JavaScript.",
    },
    tags: ["HTML", "Entities", "Unicode", "Symbols"],
    keywords: [
      {
        ru: "html символы сущности entities стрелки математика валюта юникод",
        en: "html symbols entities arrows math currency unicode",
      },
      {
        ru: "таблица символов html",
        en: "html symbol table",
      },
    ],
    path: "/tools/html-symbols",
    componentPath: "src/tools/html-symbols/HtmlSymbols.tsx",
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
