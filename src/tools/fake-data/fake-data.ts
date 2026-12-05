export type FakeLocale = "ru" | "en";

export type FakeFieldId =
  | "fullName"
  | "firstName"
  | "lastName"
  | "email"
  | "phone"
  | "company"
  | "jobTitle"
  | "city"
  | "country"
  | "street"
  | "postcode"
  | "username"
  | "uuid"
  | "date"
  | "active";

export interface FakeField {
  id: FakeFieldId;
  labelKey: string;
}

export interface FakeSettings {
  count: number;
  fields: FakeFieldId[];
  seed: number;
}

export type FakeValue = string | boolean;
export type FakeRecord = Record<string, FakeValue>;

export const FAKE_FIELDS: FakeField[] = [
  { id: "fullName", labelKey: "fake.fieldFullName" },
  { id: "firstName", labelKey: "fake.fieldFirstName" },
  { id: "lastName", labelKey: "fake.fieldLastName" },
  { id: "email", labelKey: "fake.fieldEmail" },
  { id: "phone", labelKey: "fake.fieldPhone" },
  { id: "company", labelKey: "fake.fieldCompany" },
  { id: "jobTitle", labelKey: "fake.fieldJobTitle" },
  { id: "city", labelKey: "fake.fieldCity" },
  { id: "country", labelKey: "fake.fieldCountry" },
  { id: "street", labelKey: "fake.fieldStreet" },
  { id: "postcode", labelKey: "fake.fieldPostcode" },
  { id: "username", labelKey: "fake.fieldUsername" },
  { id: "uuid", labelKey: "fake.fieldUuid" },
  { id: "date", labelKey: "fake.fieldDate" },
  { id: "active", labelKey: "fake.fieldActive" },
];

export const FAKE_LIMITS = {
  count: [1, 50] as const,
};

export const DEFAULT_FAKE_FIELDS: FakeFieldId[] = [
  "fullName",
  "email",
  "phone",
  "company",
  "city",
  "country",
];

export const DEFAULT_FAKE_SETTINGS: FakeSettings = {
  count: 8,
  fields: DEFAULT_FAKE_FIELDS,
  seed: 482193,
};

const RU_MALE_FIRST = [
  "Алексей",
  "Иван",
  "Михаил",
  "Сергей",
  "Павел",
  "Никита",
  "Артём",
  "Дмитрий",
  "Максим",
  "Андрей",
  "Егор",
  "Кирилл",
];
const RU_FEMALE_FIRST = [
  "Анна",
  "Мария",
  "Елена",
  "Ольга",
  "Дарья",
  "София",
  "Полина",
  "Екатерина",
  "Наталья",
  "Ирина",
  "Алиса",
  "Вера",
];
const RU_MALE_LAST = [
  "Иванов",
  "Смирнов",
  "Кузнецов",
  "Попов",
  "Васильев",
  "Петров",
  "Соколов",
  "Михайлов",
  "Новиков",
  "Фёдоров",
  "Морозов",
  "Волков",
];
const RU_FEMALE_LAST = [
  "Иванова",
  "Смирнова",
  "Кузнецова",
  "Попова",
  "Васильева",
  "Петрова",
  "Соколова",
  "Михайлова",
  "Новикова",
  "Фёдорова",
  "Морозова",
  "Волкова",
];

const EN_MALE_FIRST = [
  "James",
  "Oliver",
  "Henry",
  "Theo",
  "Jack",
  "Leo",
  "Oscar",
  "Ethan",
  "Noah",
  "Lucas",
  "Miles",
  "Felix",
];
const EN_FEMALE_FIRST = [
  "Olivia",
  "Amelia",
  "Isla",
  "Ava",
  "Mia",
  "Lily",
  "Freya",
  "Ella",
  "Grace",
  "Alice",
  "Nora",
  "Clara",
];
const EN_LAST = [
  "Bennett",
  "Clarke",
  "Foster",
  "Harper",
  "Mason",
  "Reed",
  "Parker",
  "Brooks",
  "Ellis",
  "Morgan",
  "Hayes",
  "Wells",
];

const RU_CITIES = [
  "Москва",
  "Санкт-Петербург",
  "Казань",
  "Новосибирск",
  "Екатеринбург",
  "Нижний Новгород",
  "Самара",
  "Ростов-на-Дону",
  "Краснодар",
  "Воронеж",
  "Пермь",
  "Уфа",
];
const EN_CITIES = [
  "London",
  "Berlin",
  "Amsterdam",
  "Barcelona",
  "Lisbon",
  "Prague",
  "Vienna",
  "Warsaw",
  "Copenhagen",
  "Stockholm",
  "Dublin",
  "Helsinki",
];
const RU_COUNTRIES = [
  "Россия",
  "Казахстан",
  "Беларусь",
  "Армения",
  "Грузия",
  "Сербия",
];
const EN_COUNTRIES = [
  "United Kingdom",
  "Germany",
  "Netherlands",
  "Spain",
  "Portugal",
  "Czechia",
  "Austria",
  "Poland",
  "Denmark",
  "Sweden",
  "Ireland",
  "Finland",
];
const RU_STREETS = [
  "Тихая",
  "Садовая",
  "Лесная",
  "Центральная",
  "Солнечная",
  "Речная",
  "Парковая",
];
const EN_STREETS = [
  "Oak",
  "Maple",
  "Cedar",
  "Willow",
  "Birch",
  "Meadow",
  "Orchard",
];
const RU_COMPANIES = [
  "Северная студия",
  "Тёплый код",
  "Мастерская идей",
  "Вектор",
  "Пиксель",
  "Контур",
  "Спутник",
  "Форма",
  "Мята",
  "Гранит",
];
const EN_COMPANIES = [
  "Northstar Studio",
  "Paper Plane",
  "Bright Side",
  "Pixel Forge",
  "Meadow Labs",
  "Clearwater",
  "Blue Oak",
  "Signal House",
  "Field Notes",
  "Atlas Works",
];
const RU_JOBS = [
  "Продуктовый дизайнер",
  "Фронтенд-разработчик",
  "Аналитик",
  "Менеджер проекта",
  "Копирайтер",
  "QA-инженер",
  "Иллюстратор",
  "Маркетолог",
];
const EN_JOBS = [
  "Product designer",
  "Frontend developer",
  "Data analyst",
  "Project manager",
  "Copywriter",
  "QA engineer",
  "Illustrator",
  "Marketing lead",
];
const EMAIL_DOMAINS = ["example.com", "mail.example", "inbox.example"];

function createRng(seed: number): () => number {
  let value = seed | 0;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let result = Math.imul(value ^ (value >>> 15), 1 | value);
    result =
      (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result;
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, list: T[]): T {
  return list[Math.floor(rng() * list.length)] ?? list[0]!;
}

function int(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function digits(rng: () => number, count: number): string {
  return Array.from({ length: count }, () => int(rng, 0, 9)).join("");
}

function transliterate(value: string): string {
  const map: Record<string, string> = {
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "e",
    ж: "zh",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "h",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "sch",
    ъ: "",
    ы: "y",
    ь: "",
    э: "e",
    ю: "yu",
    я: "ya",
  };

  return value
    .toLowerCase()
    .split("")
    .map((character) => map[character] ?? character)
    .join("")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 28);
}

function buildUuid(rng: () => number): string {
  return `${digits(rng, 8)}-${digits(rng, 4)}-4${digits(rng, 3)}-${digits(rng, 4)}-${digits(rng, 12)}`;
}

interface FakeBase {
  firstName: string;
  lastName: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  city: string;
  country: string;
  street: string;
  postcode: string;
  uuid: string;
  date: string;
  active: boolean;
}

function createBase(rng: () => number, locale: FakeLocale): FakeBase {
  const isFemale = rng() > 0.5;
  const firstName =
    locale === "ru"
      ? isFemale
        ? pick(rng, RU_FEMALE_FIRST)
        : pick(rng, RU_MALE_FIRST)
      : isFemale
        ? pick(rng, EN_FEMALE_FIRST)
        : pick(rng, EN_MALE_FIRST);
  const lastName =
    locale === "ru"
      ? isFemale
        ? pick(rng, RU_FEMALE_LAST)
        : pick(rng, RU_MALE_LAST)
      : pick(rng, EN_LAST);

  const slug = `${transliterate(firstName)}.${transliterate(lastName)}${int(rng, 10, 99)}`;
  const city = locale === "ru" ? pick(rng, RU_CITIES) : pick(rng, EN_CITIES);
  const country =
    locale === "ru" ? pick(rng, RU_COUNTRIES) : pick(rng, EN_COUNTRIES);
  const streetName =
    locale === "ru" ? pick(rng, RU_STREETS) : pick(rng, EN_STREETS);
  const postcode = locale === "ru" ? digits(rng, 6) : digits(rng, 5);
  const phone =
    locale === "ru"
      ? `+7 (9${digits(rng, 2)}) ${digits(rng, 3)}-${digits(rng, 2)}-${digits(rng, 2)}`
      : `+1 (${digits(rng, 3)}) ${digits(rng, 3)}-${digits(rng, 4)}`;
  const month = String(int(rng, 1, 12)).padStart(2, "0");
  const day = String(int(rng, 1, 28)).padStart(2, "0");
  const year = int(rng, 2018, 2025);

  return {
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
    username: slug,
    email: `${slug}@${pick(rng, EMAIL_DOMAINS)}`,
    phone,
    company:
      locale === "ru" ? pick(rng, RU_COMPANIES) : pick(rng, EN_COMPANIES),
    jobTitle: locale === "ru" ? pick(rng, RU_JOBS) : pick(rng, EN_JOBS),
    city,
    country,
    street:
      locale === "ru"
        ? `ул. ${streetName}, ${int(rng, 1, 120)}`
        : `${int(rng, 1, 120)} ${streetName} Street`,
    postcode,
    uuid: buildUuid(rng),
    date: `${year}-${month}-${day}`,
    active: rng() > 0.3,
  };
}

export function generateRecords(
  settings: FakeSettings,
  locale: FakeLocale,
): FakeRecord[] {
  const rng = createRng(settings.seed);
  const fields = FAKE_FIELDS.map((field) => field.id).filter((field) =>
    settings.fields.includes(field),
  );

  return Array.from({ length: settings.count }, () => {
    const base = createBase(rng, locale);
    const row: FakeRecord = {};
    for (const field of fields) {
      row[field] = base[field];
    }
    return row;
  });
}

export function recordsToJson(records: FakeRecord[]): string {
  return JSON.stringify(records, null, 2);
}

function csvValue(value: FakeValue): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function recordsToCsv(
  records: FakeRecord[],
  fields: FakeFieldId[],
): string {
  const rows = [
    fields.join(","),
    ...records.map((record) =>
      fields.map((field) => csvValue(record[field] ?? "")).join(","),
    ),
  ];
  return rows.join("\n");
}

export function parseFakeSettings(params: URLSearchParams): FakeSettings {
  const countParam = params.get("count");
  const countRaw =
    countParam === null ? DEFAULT_FAKE_SETTINGS.count : Number(countParam);
  const seedParam = params.get("seed");
  const seedRaw =
    seedParam === null ? DEFAULT_FAKE_SETTINGS.seed : Number(seedParam);
  const fieldsRaw = (params.get("fields") ?? "")
    .split(",")
    .filter((field): field is FakeFieldId =>
      FAKE_FIELDS.some((item) => item.id === field),
    );
  const fields = FAKE_FIELDS.map((field) => field.id).filter((field) =>
    fieldsRaw.includes(field),
  );

  return {
    count: Math.min(
      FAKE_LIMITS.count[1],
      Math.max(
        FAKE_LIMITS.count[0],
        Number.isFinite(countRaw)
          ? Math.round(countRaw)
          : DEFAULT_FAKE_SETTINGS.count,
      ),
    ),
    fields: fields.length > 0 ? fields : DEFAULT_FAKE_FIELDS,
    seed:
      Number.isFinite(seedRaw) && seedRaw > 0
        ? Math.floor(seedRaw)
        : DEFAULT_FAKE_SETTINGS.seed,
  };
}

export function serializeFakeSettings(settings: FakeSettings): string {
  const params = new URLSearchParams();
  params.set("count", String(settings.count));
  params.set("fields", settings.fields.join(","));
  params.set("seed", String(settings.seed));
  return params.toString();
}
