# susa~

Личная мастерская инструментов для фронтенд-разработчиков. Не каталог ссылок — собственные интерактивные генераторы, собранные с вниманием к деталям, клавиатуре и доступности.

**Сайт:** [hihihaha-143.github.io/helper-susa](https://hihihaha-143.github.io/helper-susa/)

Сейчас в коллекции пятнадцать инструментов: **генератор многослойных теней**, **генератор градиентов**, **генератор CSS-треугольников**, **проверка контраста** по WCAG 2.2, **помощник палитры**, **генератор оттенков 50–900**, **мобильная палитра**, **типографическая шкала**, **генератор CSS Grid**, **редактор анимаций** с cubic-bezier, **библиотека иконок Lucide**, **генератор CSS-переменных**, **инспектор клавиатуры**, **генератор фейковых данных** и **справочник HTML-символов**.

**Стек:** React 18 · TypeScript (strict) · Vite · React Router v6 · Tailwind CSS · shadcn/ui · Radix UI · Framer Motion · i18next · lucide-animated.

## Быстрый старт

```bash
pnpm install
pnpm dev
```

Приложение откроется на `http://localhost:5173`.

### Скрипты

| Команда             | Что делает                                 |
| ------------------- | ------------------------------------------ |
| `pnpm dev`          | Запускает Vite в режиме разработки         |
| `pnpm build`        | Проверяет типы и собирает production-бандл |
| `pnpm preview`      | Локальный предпросмотр собранного сайта    |
| `pnpm lint`         | ESLint                                     |
| `pnpm typecheck`    | Только проверка TypeScript                 |
| `pnpm format`       | Prettier                                   |
| `pnpm format:check` | Проверка форматирования без изменений      |

## Что внутри

- **Главная** — hero, крупный поиск с debounce, группировкой результатов и горячими клавишами `⌘K` / `Ctrl K` / `/`; сетка категорий строго в порядке конфига.
- **Генератор теней** (`/tools/shadow`) — до шести слоёв, смещения X/Y, blur, spread, HEX-цвет, прозрачность, inset, шесть пресетов и три формата экспорта.
- **Генератор градиентов** (`/tools/gradient`) — линейные, радиальные, конические и **mesh**-градиенты, до шести цветовых точек, пресеты, живое превью и экспорт в CSS / Tailwind / inline-стили.
- **Генератор треугольников** (`/tools/triangle`) — CSS-треугольники через border: направление, размер, цвет, поворот и экспорт в CSS / SCSS / JSS.
- **Проверка контраста** (`/tools/contrast`) — коэффициент по WCAG 2.2, проверки AA/AAA для обычного и крупного текста, живой пример, share-link и предложения ближайших читаемых оттенков при недостаточном контрасте.
- **Помощник палитры** (`/tools/palette`) — оттенки, аналоги, комплементарные, триада и split из базового цвета, проверка контраста на каждом образце и экспорт в CSS / Tailwind / JSON.
- **Генератор оттенков** (`/tools/shades`) — шкала 50–900 из базового цвета, десять оттенков с контрастом и экспорт в CSS / Tailwind / JSON.
- **Мобильная палитра** (`/tools/mobile-palette`) — светлая и тёмная тема, три характера палитры, живой экран приложения, токены и экспорт в CSS / Tailwind / JSON.
- **Типографическая шкала** (`/tools/type-scale`) — base size, модульные коэффициенты, интерлиньяж, fluid/clamp()-режим, живой образец, таблица токенов и экспорт в CSS / Tailwind.
- **Генератор сеток** (`/tools/grid`) — фиксированные колонки, auto-fit и произвольный `grid-template-columns`, gap, высота строк и выравнивание, живое превью из 12 ячеек и экспорт в CSS / Tailwind.
- **Редактор анимаций** (`/tools/easing`) — интерактивная кривая cubic-bezier, пресеты, длительность, кинетический предпросмотр и экспорт в CSS / Tailwind.
- **Библиотека иконок** (`/tools/icons`) — подборка из 100 иконок Lucide и вся библиотека (1 500+ иконок) с поиском, категориями, пагинацией и копированием в JSX, SVG или импорт.
- **Генератор CSS-переменных** (`/tools/css-variables`) — редактор цветов, отступов и радиусов с живым превью и экспортом в CSS, Tailwind и JSON.
- **Инспектор клавиатуры** (`/tools/keycodes`) — `key`, `code`, `keyCode`, `which`, модификаторы, история нажатий и готовый JavaScript-обработчик.
- **Генератор фейковых данных** (`/tools/fake-data`) — тестовые записи с выбором полей, количества и seed, предпросмотром, скачиванием JSON и экспортом в JSON / CSV.
- **HTML-символы** (`/tools/html-symbols`) — поиск по символам и сущностям с категориями и копированием в HTML, CSS и JavaScript.
- **Share-link** — состояние инструментов кодируется в query-параметрах, поэтому ссылкой можно поделиться без аккаунта и бэкенда.
- **Тёмная и светлая темы** — выбор сохраняется в `localStorage`, до первого кадра применяется inline-скриптом из `index.html`.
- **RU / EN** — i18next, переключение языка сохраняется.
- **Доступность** — skip-link, семантические ориентиры, combobox-паттерн поиска, слайдеры с клавиатурой, видимый focus, `prefers-reduced-motion`.
- **`/about`, `/suggest`, `/404`** — служебные страницы. Категории живут на главной и не требуют отдельного перехода.

## Конфигурация инструментов

Все данные лежат локально в [`src/config/tools.config.ts`](src/config/tools.config.ts). Категории выводятся в порядке объявления — сортировки «популярное» или «недавнее» нет.

```ts
export const categories: Category[] = [
  {
    id: "effects",
    index: 1,
    title: { ru: "Эффекты и глубина", en: "Effects & depth" },
    // ...
  },
];

export const tools: Tool[] = [
  {
    id: "shadow",
    categoryId: "effects",
    path: "/tools/shadow",
    componentPath: "src/tools/shadow/ShadowGenerator.tsx",
    // ...
  },
];
```

## Деплой

**Основной бесплатный вариант: GitHub Pages** — `https://hihihaha-143.github.io/helper-susa/`.

Netlify в России часто недоступен на уровне провайдеров, поэтому он оставлен только как резервный вариант для других регионов. GitHub Pages не требует оплаты и отдельного сервера.

### Как устроен GitHub Pages

- `.github/workflows/deploy-pages.yml` собирает сайт с `VITE_BASE_PATH=/helper-susa/`, загружает `dist` и деплоит через GitHub Pages.
- Vite добавляет базовый путь к ассетам, а React Router получает `basename` из `import.meta.env.BASE_URL`.
- Воркфлоу копирует `dist/index.html` в `dist/404.html`, поэтому прямые ссылки и обновление страницы не ломаются.
- `index.html`, `public/sitemap.xml` и `public/robots.txt` указывают на GitHub Pages.
- `usePageMeta` строит canonical/OG URL из фактического `window.location`, поэтому адреса остаются корректными.

1. Запушьте `main`.
2. Если workflow упал на шаге **Configure Pages**: GitHub не разрешил включить Pages автоматически. Один раз откройте **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. В Actions откройте **Deploy to GitHub Pages** и нажмите **Re-run all jobs**.
4. Дождитесь зелёного деплоя. Сайт будет на `https://hihihaha-143.github.io/helper-susa/`.

Это бесплатно: GitHub Pages не требует оплаты, домена или сервера.

### Netlify (резерв)

В репозитории остаются `netlify.toml` и `public/_redirects` с SPA-fallback, security-заголовками и кэшем ассетов. Build command: `pnpm build`, publish: `dist`; переменные окружения не нужны.

```bash
npx netlify-cli login
npx netlify-cli link
pnpm build
npx netlify-cli deploy --prod --dir=dist
```

На Netlify форма `suggest` уходит в Netlify Forms. На GitHub Pages отдельного бэкенда нет, поэтому та же форма открывает подготовленный issue в GitHub — без оплаты и сторонних сервисов. В локальной разработке отправка имитируется.

При переезде на собственный домен замените `https://hihihaha-143.github.io/helper-susa` в `index.html`, `public/sitemap.xml` и `public/robots.txt`; canonical страниц обновится сам.

## Структура проекта

```text
.github/
  workflows/
    deploy-pages.yml  # сборка и деплой на GitHub Pages
src/
  components/         # layout, поиск, карточки, общие компоненты
    ui/               # shadcn/ui-примитивы
  config/             # tools.config.ts — единственный источник данных
  hooks/              # debounce, page meta
  i18n/               # RU/EN ресурсы и инициализация
  pages/              # главная, инструменты, о проекте, suggest, 404
  tools/shadow/       # генератор теней и его логика
  tools/gradient/     # линейные, радиальные и конические градиенты
  tools/triangle/     # CSS-треугольники через border
  tools/contrast/     # проверка контраста и подбор оттенков текста
  tools/palette/      # палитра из базового цвета
  tools/shades/       # шкала оттенков 50–900
  tools/mobile-palette/ # палитра мобильного приложения
  tools/type-scale/   # типографическая шкала и fluid-токены
  tools/grid/         # генератор CSS Grid
  tools/easing/       # кривая cubic-bezier и предпросмотр
  tools/icons/        # поиск и копирование иконок
  tools/css-variables/ # редактор дизайн-токенов
  tools/keycodes/     # инспектор клавиатурных событий
  tools/fake-data/    # генератор тестовых записей
  tools/html-symbols/ # справочник символов и HTML-сущностей
  lib/                # утилиты
  styles/             # Tailwind-слои и дизайн-токены
public/
  _redirects
  favicon.svg
  og-image.png
  robots.txt
  sitemap.xml
```

## Дизайн-токены

Основной акцент — глубокий инжирный `#3B1F3A` (`--fig`). Светлая и тёмная палитры описаны CSS-переменными в `src/styles/globals.css`; Tailwind подключён к ним через `hsl(var(--…))`.

Радиус карточек — `16px`. Шрифт — Inter Variable (локально, без внешнего CDN).

## shadcn/ui

Проект уже существовал, поэтому вместо `shadcn init` (он нужен для нового проекта) примитивы установлены официальным CLI из registry:

```bash
pnpm dlx shadcn@4.24.1 add button input textarea label slider switch dialog sonner --overwrite
```

Для корректного разрешения alias `@/*` добавлены `baseUrl` и `paths` в корневой `tsconfig.json`. Конфигурация находится в `components.json` (Vite, Tailwind CSS v3, style `new-york`, base `radix`). Поэтому новые компоненты можно ставить той же командой `pnpm dlx shadcn@latest add …`.

Исходники лежат в `src/components/ui/`. Поверх registry-компонентов сохранены проектные адаптации: брендовые CSS-переменные, размеры и типографика, `thumbLabel`/`thumbValueText` для доступных слайдеров, `closeLabel` для диалога и тосты, использующие собственный `ThemeProvider` вместо `next-themes`.

## lucide-animated

`lucide-animated` публикует все иконки одним barrel-файлом ~1,4 МБ. Чтобы не отправлять в бандл неиспользуемые анимации, в `vite.config.ts` есть небольшой build-time фильтр, который оставляет только иконки из `ANIMATED_ICONS`. При добавлении новой анимированной иконки добавьте её имя в этот список.

## Проверки

Проект проверен в production-сборке:

- `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm build` — без ошибок.
- Lighthouse (mobile, Chrome, production preview): **Performance 99–100 / Accessibility 100 / Best Practices 100 / SEO 100** на главной странице и страницах инструментов.
- `axe-core` (WCAG 2.2 AA, light/dark): 0 нарушений на главной, страницах инструментов, `/about`, `/suggest` и 404.
- E2E-сценарии в браузере: поиск с клавиатуры, смена темы и языка с сохранением, добавление/удаление слоёв, пресеты, слайдеры без потери позиции скролла, HEX-валидация, copy/share, восстановление состояния из ссылки, подбор контрастных оттенков, шкала 50–900, мобильная палитра в двух темах, типографическая шкала, редактирование токенов, CSS Grid с кастомным шаблоном, кривая cubic-bezier, вся библиотека Lucide, градиенты и их цветовые точки, CSS-треугольники, инспектор клавиатуры, генерация тестовых записей и seed, HTML-символы и сущности, экспорт CSS/SCSS/JSS/Tailwind/JSON/CSV, мобильное меню, валидация и отправка формы.

Canonical и OG URL страниц строятся из фактического адреса в `usePageMeta`; статический домен для GitHub Pages задан в `index.html`, `public/sitemap.xml` и `public/robots.txt`.

## Лицензия

[MIT](LICENSE) © 2026 susa~
