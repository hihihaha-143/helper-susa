# susa~

Личная мастерская инструментов для фронтенд-разработчиков. Не каталог ссылок — собственные интерактивные генераторы, собранные с вниманием к деталям, клавиатуре и доступности.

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

## Деплой на Netlify

В репозитории уже есть:

- `netlify.toml` — команда сборки, папка `dist`, SPA-редирект и security-заголовки;
- `public/_redirects` — fallback `/* /index.html 200`;
- форма `suggest` — Netlify Forms, скрытая статическая декларация добавлена в `index.html`.

### Готовность

- Node.js зафиксирован на **22** в `.nvmrc` и `netlify.toml`.
- Сборка статическая: `pnpm build` → `dist/`, без API и переменных окружения.
- `dist/`, `node_modules/` и локальные `screenshots/` не попадают в git.
- SPA-редирект, security-заголовки, `robots.txt` и `sitemap.xml` лежат в репозитории.
- `suggest` использует Netlify Forms; после первого деплоя проверьте заявки в панели Netlify и настройте уведомления.

Перед публичным запуском замените домен-пример `https://susa-tools.netlify.app` в `index.html`, `public/sitemap.xml`, `public/robots.txt` и `usePageMeta`, если сайт будет на другом домене.

**Вариант 1. Git-деплой**

1. Запушьте репозиторий на GitHub.
2. В Netlify: **Add new site → Import an existing project**.
3. Выберите репозиторий. Build command: `pnpm build`, publish directory: `dist`.
4. После деплоя проверьте форму `suggest` в **Site configuration → Forms** и настройте уведомления о заявках.

**Вариант 2. Netlify CLI**

```bash
npx netlify-cli login
npx netlify-cli link
pnpm build
npx netlify-cli deploy --prod --dir=dist
```

SPA-роутинг работает благодаря `_redirects` и `netlify.toml`.

В локальной разработке отправка формы имитируется, чтобы можно было пройти весь сценарий без бэкенда. На Netlify форма `suggest` принимается через Netlify Forms после деплоя — отдельный бэкенд не нужен. Локальный `pnpm preview` не заменяет проверку формы на живом сайте.

## Структура проекта

```text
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

В `netlify.toml` и `sitemap.xml` используется домен-пример `https://susa-tools.netlify.app`. Если вы подключите другой домен, замените его в `index.html` (canonical/OG), `public/sitemap.xml`, `public/robots.txt` и в `usePageMeta`.

## Лицензия

[MIT](LICENSE) © 2026 susa~
