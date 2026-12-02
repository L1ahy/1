// ============================================================
// Расчётный движок «Оцени бизнес» — v2.0
// Методы: мультипликаторный (основной, проверен на 10 кейсах),
// DCF (дисконтирование денежных потоков, проверка),
// чистые активы (ликвидационная планка).
// Плюс: разбор по формулам, советы с эффектом в деньгах, флаги рисков.
// ============================================================

export type Scenario = "mine" | "theirs";
export type Purpose = "sell" | "buy" | "bank" | "inherit" | "curious";
export type IndustryId =
  | "cafe" | "retail" | "auto" | "beauty" | "fitness"
  | "build" | "marketplace" | "school" | "delivery" | "other";

export interface Industry {
  id: IndustryId;
  label: string;
  multLo: number;
  multHi: number;
  marginLo: number;
  marginHi: number;
  marginLabel: string;
  /** типичный срок окупаемости малого бизнеса в отрасли, лет */
  payback: [number, number];
}

export const INDUSTRIES: Industry[] = [
  { id: "cafe", label: "Кафе, кофейня, ресторан", multLo: 1.5, multHi: 3.0, marginLo: 0.10, marginHi: 0.15, marginLabel: "10–15%", payback: [1.5, 3] },
  { id: "retail", label: "Розничный магазин", multLo: 1.5, multHi: 2.5, marginLo: 0.02, marginHi: 0.06, marginLabel: "2–6%", payback: [1.5, 2.5] },
  { id: "auto", label: "Автосервис, шиномонтаж, автомойка", multLo: 2.0, multHi: 3.0, marginLo: 0.15, marginHi: 0.25, marginLabel: "15–25%", payback: [2, 3] },
  { id: "beauty", label: "Салон красоты, барбершоп, ногтевая студия", multLo: 1.5, multHi: 2.5, marginLo: 0.10, marginHi: 0.20, marginLabel: "10–20%", payback: [1.5, 2.5] },
  { id: "fitness", label: "Фитнес-зал, студия йоги, секция", multLo: 1.5, multHi: 3.0, marginLo: 0.15, marginHi: 0.25, marginLabel: "15–25%", payback: [1.5, 3] },
  { id: "build", label: "Строительство, ремонт, отделка", multLo: 1.0, multHi: 2.0, marginLo: 0.05, marginHi: 0.12, marginLabel: "5–12%", payback: [1, 2] },
  { id: "marketplace", label: "Интернет-магазин, торговля на маркетплейсах", multLo: 2.0, multHi: 3.5, marginLo: 0.08, marginHi: 0.15, marginLabel: "8–15%", payback: [2, 3.5] },
  { id: "school", label: "Онлайн-школа, курсы, консультации", multLo: 1.5, multHi: 3.0, marginLo: 0.20, marginHi: 0.35, marginLabel: "20–35%", payback: [1.5, 3] },
  { id: "delivery", label: "Доставка, логистика, грузоперевозки", multLo: 1.5, multHi: 2.5, marginLo: 0.08, marginHi: 0.15, marginLabel: "8–15%", payback: [1.5, 2.5] },
  { id: "other", label: "Другое (универсальный расчёт)", multLo: 1.5, multHi: 2.5, marginLo: 0.08, marginHi: 0.15, marginLabel: "8–15%", payback: [1.5, 2.5] },
];

export interface Answers {
  scenario: Scenario;
  purpose: Purpose | null;
  industry: IndustryId | null;
  age: "lt1" | "1to2" | "3to5" | "gt5" | null;
  profitKnown: "profit" | "revenue" | null;
  profit: number;
  revenue: number;
  salarySeparated: boolean | null;
  evenness: "even" | "waves" | "gaps" | null;
  trend: "growth" | "stable" | "slowDown" | "fastDown" | null;
  seasonality: "none" | "weak" | "strong" | null;
  ownerDep: "none" | "middle" | "full" | null;
  sourceDep: "none" | "compensable" | "critical" | null;
  lease: "own" | "long" | "short" | null;
  premisesValue: number;
  equipment: number;
  inventory: number;
  transport: number;
  debts: number;
  leasingDebt: number;
  startupCost: number;
  employees: "solo" | "few" | "team" | "manager" | null;
  reputation: "good" | "neutral" | "bad" | null;
  askingPrice: number;
  docsConfirmed: boolean | null;
}

export type Grade = "A" | "B" | "C" | "D" | null;

export interface ScorePart { label: string; delta: number }
export interface SensitivityRow { label: string; lo: number; hi: number; mid: number }
export interface Negotiation { open: string; target: string; limit: string; note: string }
export interface ReverseCheck {
  price: number;
  needLo: number;
  needHi: number;
  premium: number;
  verdictTitle: string;
  verdictText: string;
  questions: string[];
}

export const emptyAnswers: Answers = {
  scenario: "mine",
  purpose: null,
  industry: null,
  age: null,
  profitKnown: null,
  profit: 0,
  revenue: 0,
  salarySeparated: null,
  evenness: null,
  trend: null,
  seasonality: null,
  ownerDep: null,
  sourceDep: null,
  lease: null,
  premisesValue: 0,
  equipment: 0,
  inventory: 0,
  transport: 0,
  debts: 0,
  leasingDebt: 0,
  startupCost: 0,
  employees: null,
  reputation: null,
  askingPrice: 0,
  docsConfirmed: null,
};

// ---------- Типы результата ----------

export interface Adjustment { label: string; flo: number; fhi: number }
export interface MethodRow { label: string; formula: string; value: string; note: string }
export interface FormulaStep { title: string; lines: string[] }
export interface AdviceItem {
  title: string;
  detail: string;
  gainLo: number; // % к средней цене, если сделать
  gainHi: number;
  effort: 1 | 2 | 3;
  time: string;
}
export interface RiskFlag { level: "red" | "yellow"; text: string }
export interface Comparison { kind: "ok" | "trade" | "risk" | "below"; title: string; text: string }

export interface ValuationResult {
  mode: "standard" | "reverse";
  lo: number;
  hi: number;
  mid: number;
  profitLo: number;
  profitHi: number;
  profitBasis: "confirmed" | "declared" | "revenue";
  askingPrice: number;
  baseLo: number;
  baseHi: number;
  kLo: number;
  kHi: number;
  adjustments: Adjustment[];
  assets: number;
  debts: number;
  liquidation: number;
  dcf: { point: number; lo: number; hi: number; r: number; gLabel: string; exitMult: number };
  methods: MethodRow[];
  formulaSteps: FormulaStep[];
  paybackYears: number | null;
  revenueMultiple: number | null;
  upFactors: string[];
  downFactors: string[];
  assumptions: string[];
  comparison: Comparison | null;
  purposeNote: string;
  bankNote: string | null;
  liquidityNote: string | null;
  startupCompare: { kind: "below" | "similar" | "premium"; text: string } | null;
  advice: AdviceItem[];
  advicePotential: { from: number; to: number };
  buyerChecklist: string[];
  flags: RiskFlag[];
  score: number | null;
  grade: Grade;
  gradeLabel: string | null;
  gradeNote: string | null;
  scoreParts: ScorePart[];
  sensitivity: SensitivityRow[];
  paybackRange: [number | null, number | null];
  paybackVerdict: string | null;
  negotiation: Negotiation | null;
  consensus: string[];
  reverse: ReverseCheck | null;
}

const DISCONT_30 = 0.70; // прибыль не подтверждена документами
const LIQ_HAIRCUT = 0.85; // ликвидационный дисконт на активы
const KLO_FLOOR = 0.42; // суммарный дисконт за риски не опускается ниже −58%
const KHI_CAP = 2.2; // суммарная премия не поднимает цену более чем в 2,2 раза

// ---------- Форматирование ----------

export function fmtRub(x: number): string {
  return new Intl.NumberFormat("ru-RU").format(Math.round(x)) + " ₽";
}

export function fmtMln(x: number): string {
  if (x >= 1_000_000) {
    const m = x / 1_000_000;
    const s = m >= 10 ? m.toFixed(0) : m.toFixed(1).replace(".", ",");
    return s.replace(",0", "") + " млн ₽";
  }
  if (x >= 1_000) return Math.round(x / 1000) + " тыс. ₽";
  return Math.round(x) + " ₽";
}

export function fmtRangeMln(lo: number, hi: number): string {
  return `${fmtMln(lo)} — ${fmtMln(hi)}`;
}

function pct(x: number): string {
  return (x * 100).toLocaleString("ru-RU", { maximumFractionDigits: 0 }) + "%";
}

function num2(x: number): string {
  return x.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function round10k(x: number): number {
  return Math.max(0, Math.round(x / 10000) * 10000);
}

// ---------- DCF ----------

/** Годовые темпы роста CF по ответу о тренде (затухающие к концу горизонта) */
function growthPath(trend: Answers["trend"]): { g: number; label: string } {
  switch (trend) {
    case "growth": return { g: 0.08, label: "+8% в год (с затуханием до +3%)" };
    case "stable": return { g: 0.03, label: "+3% в год" };
    case "slowDown": return { g: -0.06, label: "−6% в год (с выходом в 0%)" };
    case "fastDown": return { g: -0.12, label: "−12% в год (с выходом в 0%)" };
    default: return { g: 0.02, label: "+2% в год" };
  }
}

function dcfValue(p: number, g: number, r: number, exitMult: number): number {
  let pv = 0;
  let cf = p;
  for (let t = 1; t <= 5; t++) {
    // первые 3 года — темп g, затем плавный выход к +2%
    const gt = t <= 3 ? g : g > 0 ? Math.max(0.02, g * (1 - (t - 3) * 0.3)) : Math.max(0, g * (1 - (t - 3) * 0.45));
    cf *= 1 + gt;
    pv += cf / Math.pow(1 + r, t);
  }
  const tv = (cf * exitMult) / Math.pow(1 + r, 5);
  return pv + tv;
}

// ---------- Скоринг: индекс привлекательности 0–100 и класс A–D ----------

function computeScore(
  a: Answers,
  ctx: { paybackYears: number | null; netAssets: number },
): { score: number; grade: "A" | "B" | "C" | "D"; gradeLabel: string; gradeNote: string; parts: ScorePart[] } {
  const parts: ScorePart[] = [];
  const add = (label: string, delta: number) => parts.push({ label, delta });

  // База качества прибыли
  if (a.scenario === "theirs" && a.docsConfirmed === true) add("Прибыль подтверждена документами", 8);
  else if (a.scenario === "mine" && a.profitKnown === "profit") add("Прибыль известна и принята в расчёт", 6);
  else if (a.profitKnown === "revenue") add("Прибыль прикинута по выручке — точности нет", -8);

  // Тренд
  if (a.trend === "growth") add("Выручка растёт", 5);
  else if (a.trend === "stable") add("Выручка стабильна", 2);
  else if (a.trend === "slowDown") add("Выручка понемногу падает", -12);
  else if (a.trend === "fastDown") add("Сильное падение выручки", -28);

  // Зависимости и равномерность
  if (a.ownerDep === "none") add("Работает без личного участия владельца", 8);
  else if (a.ownerDep === "middle") add("Средняя зависимость от владельца", -2);
  else if (a.ownerDep === "full") add("Полная зависимость от владельца", -18);
  if (a.seasonality === "none") add("Ровный спрос весь год", 4);
  else if (a.seasonality === "strong") add("Сильная сезонность", -10);
  if (a.evenness === "even") add("Доход ровный по месяцам", 3);
  else if (a.evenness === "gaps") add("Бывают провалы в убыток", -7);
  if (a.sourceDep === "none") add("Источников дохода много", 6);
  else if (a.sourceDep === "compensable") add("Зависимость от одного источника (компенсируемая)", -3);
  else if (a.sourceDep === "critical") add("Критическая зависимость от одного источника", -16);

  // Помещение, возраст, репутация, команда
  if (a.lease === "own") add("Собственное помещение", 8);
  else if (a.lease === "long") add("Договор аренды на 3+ года", 5);
  else if (a.lease === "short") add("Короткая аренда", -10);
  if (a.age === "gt5") add("Возраст больше 5 лет", 5);
  else if (a.age === "3to5") add("Возраст 3–5 лет", 3);
  else if (a.age === "lt1") add("Бизнесу меньше года", -8);
  if (a.reputation === "good") add("Постоянные клиенты и хорошая репутация", 4);
  else if (a.reputation === "bad") add("Претензии и негативные отзывы", -10);
  if (a.employees === "manager") add("Есть управляющий", 5);
  else if (a.employees === "team") add("Команда с заменами", 2);
  else if (a.employees === "solo") add("Всё держится на одном человеке", -6);

  // Активы и окупаемость
  if (ctx.netAssets > 0) add("Чистые активы усиливают цену", 4);
  else if (ctx.netAssets < 0) add("Долги превышают активы", -4);
  if (ctx.paybackYears !== null) {
    if (ctx.paybackYears <= 2) add("Быстрая окупаемость (до 2 лет)", 4);
    else if (ctx.paybackYears <= 3.5) add("Окупаемость в норме отрасли", 2);
    else if (ctx.paybackYears > 5) add("Окупаемость дольше 5 лет", -10);
  }

  const score = Math.max(0, Math.min(100, 40 + parts.reduce((s, p) => s + p.delta, 0)));
  const grade = score >= 82 ? "A" : score >= 62 ? "B" : score >= 42 ? "C" : "D";
  const labels: Record<"A" | "B" | "C" | "D", [string, string]> = {
    A: ["A · ликвидный актив", "Сильный результат: минусов мало, документировать и продавать можно без долгой подготовки. Цену держите ближе к верхней границе"],
    B: ["B · здоровый бизнес", "Бизнес продаётся: плюсы перевешивают, но покупатель будет копать. Закройте вопросы из плана действий — и цена уйдёт вверх"],
    C: ["C · системные риски", "Минусы бьют по цене. Реальный путь к хорошей сделке — сначала план действий, потом выход на рынок"],
    D: ["D · высокий риск", "В таком виде бизнес малоликвиден: цену придётся уступать заметно. Либо план действий, либо снижение ожиданий"],
  };
  return { score, grade, gradeLabel: labels[grade][0], gradeNote: labels[grade][1], parts: parts.sort((x, y) => x.delta - y.delta) };
}

// ---------- Обратная задача: проверка цены, когда цифр нет ----------

function buildReverse(a: Answers, ind: Industry): ValuationResult {
  const premium = a.trend === "growth" ? 1.15 : 1.0;
  const price = a.askingPrice;
  const needHi = price / (ind.multLo * premium); // порог при нижнем множителе
  const needLo = price / (ind.multHi * premium); // порог при верхнем множителе

  const assets =
    (a.equipment || 0) + (a.inventory || 0) + (a.transport || 0) +
    (a.lease === "own" ? a.premisesValue || 0 : 0);
  const debts = (a.debts || 0) + (a.leasingDebt || 0);
  const liquidation = Math.max(0, assets * LIQ_HAIRCUT - debts);

  const flags: RiskFlag[] = [];
  const advice: AdviceItem[] = [];
  if (price > 0) {
    flags.push({ level: "yellow", text: "Цифры прибыли не показаны — оценка сделана от обратного, по цене из объявления" });
    advice.push({
      title: "Запросите выписку по счёту за 12 месяцев до любого торга",
      detail: `Порог честности для этой цены — прибыль от ${fmtMln(needLo)} до ${fmtMln(needHi)} в год. Пока выписки нет, любая цена — только слова продавца`,
      gainLo: 0, gainHi: 0, effort: 1, time: "1–3 дня",
    });
    advice.push({
      title: "Проверьте, что входит в цену",
      detail: "Товарный запас, оборудование, депозиты по аренде и аккаунты часто «забывают» указать. Если что-то продаётся отдельно — реальная цена сделки выше объявленной",
      gainLo: 0, gainHi: 0, effort: 1, time: "1 день",
    });
  } else {
    flags.push({ level: "red", text: "Цена и прибыль неизвестны — для проверки объявления нужны хотя бы они" });
  }

  const methods: MethodRow[] = [
    {
      label: "Обратная задача (порог прибыли)",
      formula: `Цена ÷ (множитель отрасли × премия): ${fmtMln(price)} ÷ (${num2(ind.multLo)}–${num2(ind.multHi)} × ${num2(premium)})`,
      value: `${fmtMln(needLo)} — ${fmtMln(needHi)} прибыли в год`,
      note: "Минимальная подтверждённая прибыль, при которой объявление честное",
    },
  ];
  if (assets > 0) {
    methods.push({
      label: "Чистые активы (ликвидационная планка)",
      formula: `Активы ${fmtRub(assets)} × 0,85 − долги ${fmtRub(debts)}`,
      value: fmtMln(liquidation),
      note: "Сколько выручено, если просто продать имущество и закрыться",
    });
  }

  return {
    mode: "reverse",
    lo: 0, hi: 0, mid: 0,
    profitLo: 0, profitHi: 0,
    profitBasis: "declared",
    askingPrice: price,
    baseLo: 0, baseHi: 0, kLo: 1, kHi: 1,
    adjustments: [],
    assets, debts, liquidation,
    dcf: { point: 0, lo: 0, hi: 0, r: 0.25, gLabel: "—", exitMult: ind.multLo },
    methods,
    formulaSteps: [
      {
        title: "Шаг 1. Порог прибыли от обратного",
        lines: [
          `P_min = Цена ÷ (множитель × премия за рост)`,
          `P_min = ${fmtMln(price)} ÷ ${num2(ind.multHi)} × ${num2(premium)} = ${fmtMln(needLo)} (по верхнему множителю отрасли)`,
          `P_min = ${fmtMln(price)} ÷ ${num2(ind.multLo)} × ${num2(premium)} = ${fmtMln(needHi)} (по нижнему множителю)`,
        ],
      },
      {
        title: "Шаг 2. Пороги решения",
        lines: [
          `Подтверждённая прибыль ≥ ${fmtMln(needHi)} → цена справедливая, можно торговаться`,
          `Прибыль ${fmtMln(needLo)} — ${fmtMln(needHi)} → есть пространство торга вниз`,
          `Прибыль < ${fmtMln(needLo)} или цифр нет → цена не обоснована`,
        ],
      },
    ],
    paybackYears: null,
    revenueMultiple: null,
    upFactors: [],
    downFactors: ["Цифры прибыли не показаны — проверить объявление без них нельзя"],
    assumptions: [
      `Премия за рост +15% ${premium > 1 ? "применена: продавец заявляет рост выручки" : "не применена: рост выручки не заявлен"}`,
    ],
    comparison: null,
    purposeNote: "Это проверка от обратного: не «сколько стоит бизнес», а «какая прибыль оправдывает цену». Спросите у продавца выписку за 12 месяцев и сравните с порогом ниже",
    bankNote: null,
    liquidityNote: null,
    startupCompare: null,
    advice,
    advicePotential: { from: 0, to: 0 },
    buyerChecklist: [
      "Выписка по счёту за 12 месяцев — свести с порогом прибыли из расчёта",
      "Почему продаёт: причина должна быть проверяемой, а не «переезд в другой город»",
      "Договор аренды: срок, ставка, право передачи новому владельцу",
      "Что входит в цену: товар, оборудование, аккаунты, подписи, лицензии",
      "Долги и лизинг: сверка с кредиторами и налоговой перед сделкой",
    ],
    flags,
    score: null,
    grade: null,
    gradeLabel: null,
    gradeNote: null,
    scoreParts: [],
    sensitivity: [],
    paybackRange: [null, null],
    paybackVerdict: null,
    negotiation: null,
    consensus: [],
    reverse: {
      price,
      needLo,
      needHi,
      premium,
      verdictTitle: `Порог честности для цены ${fmtMln(price)}`,
      verdictText: `Чтобы объявление было честным, бизнес должен приносить не меньше ${fmtMln(needLo)} — ${fmtMln(needHi)} чистой прибыли в год. Порог зависит от множителя отрасли (${num2(ind.multLo)}–${num2(ind.multHi)})${premium > 1 ? " и премии за рост +15%" : ""}. Сверьте порог с выпиской продавца: ниже порога — торг или отказ, выше — можно обсуждать сделку`,
      questions: [
        "Выписка по счёту за 12 месяцев (не скриншот, а выписка)",
        "Какие месяцы слабые и почему",
        "Что входит в цену, а что продаётся отдельно",
        "Кто держит отношения с клиентами и поставщиками",
        "Долги, лизинг и зарплатные долги сотрудникам",
      ],
    },
  };
}

// ---------- Главный расчёт ----------

export function evaluate(a: Answers): ValuationResult {
  const ind = INDUSTRIES.find((i) => i.id === a.industry) ?? INDUSTRIES[9];

  // Обратная задача: цифр нет, есть только цена из объявления
  if (a.profitKnown === "reverse") return buildReverse(a, ind);

  const upFactors: string[] = [];
  const downFactors: string[] = [];
  const assumptions: string[] = [];
  const adjustments: Adjustment[] = [];
  const flags: RiskFlag[] = [];
  const advice: AdviceItem[] = [];

  // ===== Шаг 1. Нормализация прибыли =====
  let profitLo: number;
  let profitHi: number;
  let profitBasis: ValuationResult["profitBasis"] = "confirmed";
  let step1Lines: string[];

  if (a.profitKnown === "profit" && a.profit > 0) {
    profitLo = a.profit;
    profitHi = a.profit;
    step1Lines = [`P (чистая прибыль за год) = ${fmtRub(a.profit)}`];
    if (a.scenario === "theirs" && a.docsConfirmed === false) {
      profitLo *= DISCONT_30;
      profitHi *= DISCONT_30;
      profitBasis = "declared";
      downFactors.push("Прибыль не подтверждена документами — применён дисконт минус 30%");
      flags.push({ level: "red", text: "Продавец не показывает документы: вы платите за слова, а не за подтверждённый доход" });
      step1Lines = [
        `P заявленная = ${fmtRub(a.profit)}`,
        `P рабочая = ${fmtRub(a.profit)} × 0,70 (дисконт за отсутствие документов) = ${fmtRub(profitLo)}`,
      ];
    }
  } else {
    profitLo = a.revenue * ind.marginLo;
    profitHi = a.revenue * ind.marginHi;
    profitBasis = "revenue";
    assumptions.push(
      `Прибыль оценена по выручке и типичной маржинальности отрасли «${ind.label}» (${ind.marginLabel}). Проверьте цифры по выписке счёта за 12 месяцев`,
    );
    step1Lines = [
      `Выручка R = ${fmtRub(a.revenue)}`,
      `Маржинальность отрасли: ${ind.marginLabel}`,
      `P = R × маржа = ${fmtRub(a.revenue)} × ${ind.marginLo * 100}–${ind.marginHi * 100}% = ${fmtRub(profitLo)} — ${fmtRub(profitHi)}`,
    ];
    if (a.scenario === "theirs" && a.docsConfirmed === false) {
      profitLo *= DISCONT_30;
      profitHi *= DISCONT_30;
      profitBasis = "declared";
      downFactors.push("Цифры продавца не подтверждены документами — применён дисконт минус 30%");
      flags.push({ level: "red", text: "Продавец не показывает документы: вы платите за слова, а не за подтверждённый доход" });
      step1Lines.push(`Дисконт за отсутствие документов: P = ... × 0,70 = ${fmtRub(profitLo)} — ${fmtRub(profitHi)}`);
    }
  }

  // ===== Шаг 2. Базовый диапазон: прибыль × множитель отрасли =====
  const baseLo = profitLo * ind.multLo;
  const baseHi = profitHi * ind.multHi;

  // ===== Шаг 3. Корректировки (каждый фактор умножает обе границы) =====
  if (a.salarySeparated === false && a.scenario === "mine") {
    adjustments.push({ label: "Зарплата владельца не выделена", flo: 0.80, fhi: 0.80 });
    downFactors.push("Ваша зарплата не выделена из прибыли — часть дохода это ваш труд, а не цена бизнеса");
    advice.push({
      title: "Оформите себе зарплату и проработайте так 6–12 месяцев",
      detail: "Из прибыли выделяется ваш труд. Покупатель платит за бизнес, а не за вас: если прибыль «на бумаге» больше реальной цены дела, он будет торговаться агрессивно",
      gainLo: 20, gainHi: 25, effort: 1, time: "1–2 месяца",
    });
  }
  if (a.ownerDep === "middle") {
    adjustments.push({ label: "Средняя зависимость от владельца", flo: 0.85, fhi: 0.85 });
    downFactors.push("Бизнес средне зависит от владельца лично");
    advice.push({
      title: "Делегируйте ключевые отношения и процессы",
      detail: "Передайте сотрудникам связь с клиентами, закупки и регламенты. Чем меньше бизнес привязан к вам лично, тем выше цена",
      gainLo: 15, gainHi: 20, effort: 2, time: "2–4 месяца",
    });
  } else if (a.ownerDep === "full") {
    adjustments.push({ label: "Полная зависимость от владельца", flo: 0.65, fhi: 0.80 });
    downFactors.push("Полная зависимость от владельца: без вас дело остановится");
    flags.push({ level: "yellow", text: "Без владельца бизнес останавливается — круг покупателей сильно сужается" });
    advice.push({
      title: "Наймите и обучите замену, задокументируйте процессы",
      detail: "Управляющий + инструкции + передача отношений с клиентами. Это самое трудоёмкое действие в списке, но и самое дорогое по эффекту",
      gainLo: 25, gainHi: 50, effort: 3, time: "3–6 месяцев",
    });
  } else if (a.ownerDep === "none") {
    upFactors.push("Есть управляющий и команда — бизнес работает без владельца");
  }
  if (a.seasonality === "weak") {
    adjustments.push({ label: "Слабая сезонность", flo: 0.90, fhi: 0.95 });
  } else if (a.seasonality === "strong") {
    adjustments.push({ label: "Сильная сезонность", flo: 0.80, fhi: 0.90 });
    downFactors.push("Сильная сезонность: часть года бизнес почти не зарабатывает");
    advice.push({
      title: "Добавьте несезонный продукт или услугу",
      detail: "Ровная выручка круглый год — прямой плюс к цене: покупателю проще платить кредит за бизнес при стабильном денежном потоке",
      gainLo: 15, gainHi: 25, effort: 2, time: "3–6 месяцев",
    });
  }
  if (a.evenness === "gaps") {
    adjustments.push({ label: "Провалы в убыток", flo: 0.90, fhi: 0.90 });
    downFactors.push("Бывают месяцы почти без дохода или в минус");
  }
  if (a.trend === "growth") {
    adjustments.push({ label: "Растущая выручка", flo: 1.10, fhi: 1.25 });
    upFactors.push("Выручка растёт — покупатель платит за будущее");
  } else if (a.trend === "slowDown") {
    adjustments.push({ label: "Падение выручки", flo: 0.70, fhi: 0.85 });
    downFactors.push("Выручка понемногу падает");
    advice.push({
      title: "Стабилизируйте выручку 3–6 месяцев перед продажей",
      detail: "Верните ушедших клиентов, запустите повторные продажи и акции удержания. Покупатель платит за тренд: ровная выручка ценнее падающей на те же деньги",
      gainLo: 25, gainHi: 35, effort: 2, time: "3–6 месяцев",
    });
  } else if (a.trend === "fastDown") {
    adjustments.push({ label: "Сильное падение выручки", flo: 0.65, fhi: 0.75 });
    downFactors.push("Выручка падает сильно — рынок уходит или пришёл сильный конкурент");
    flags.push({ level: "red", text: "Сильное падение выручки: сначала разберитесь в причине, иначе сделка может сорваться на проверке" });
    advice.push({
      title: "Разберитесь с причиной падения и остановите его",
      detail: "Пока выручка падает, продать дорого не получится: покупатель закладывает в цену дальнейшее снижение. Стабилизация тренда — условие любой хорошей сделки",
      gainLo: 40, gainHi: 55, effort: 3, time: "6+ месяцев",
    });
  }
  if (a.sourceDep === "compensable") {
    adjustments.push({ label: "Зависимость от одного источника (компенсируемая)", flo: 0.85, fhi: 0.95 });
    downFactors.push("Есть зависимость от одного источника (клиент, поставщик, площадка), но её можно компенсировать");
    advice.push({
      title: "Ведите 2–3 новых источника параллельно",
      detail: "Новые клиенты, поставщики или каналы трафика снижают зависимость. Даже частичная диверсификация поднимает цену",
      gainLo: 10, gainHi: 15, effort: 2, time: "2–4 месяца",
    });
  } else if (a.sourceDep === "critical") {
    adjustments.push({ label: "Критическая зависимость от одного источника", flo: 0.75, fhi: 0.90 });
    downFactors.push("Критическая зависимость от одного источника — при потере бизнес просядет");
    flags.push({ level: "red", text: "Большая часть оборота держится на одном клиенте/поставщике/площадке — это главный риск сделки" });
    advice.push({
      title: "Диверсифицируйте источники дохода",
      detail: "Продлите контракт с якорным источником на 1–2 года и параллельно добавьте 2–3 новых. Концентрация 30–40% на одном источнике — стандартный красный флаг для покупателя",
      gainLo: 25, gainHi: 35, effort: 2, time: "2–4 месяца",
    });
  }
  if (a.lease === "short") {
    adjustments.push({ label: "Короткая аренда", flo: 0.85, fhi: 0.90 });
    downFactors.push("Короткая аренда (до года) или угроза повышения ставки");
    advice.push({
      title: "Продлите договор аренды на 3+ года и зафиксируйте ставку",
      detail: "Самое дешёвое действие с самым быстрым эффектом: переговоры с арендодателем снимают дисконт целиком. Помещение — первый вопрос любого покупателя",
      gainLo: 15, gainHi: 20, effort: 1, time: "2–6 недель",
    });
  } else if (a.lease === "own") {
    upFactors.push("Собственное помещение — сильный актив и аргумент в торге");
  } else if (a.lease === "long") {
    upFactors.push("Договор аренды на 3+ года — место гарантировано");
  }
  if (a.age === "lt1") {
    adjustments.push({ label: "Бизнесу меньше года", flo: 0.85, fhi: 0.95 });
    downFactors.push("Бизнесу меньше года — покупатели считают его рискованным");
  } else if (a.age === "1to2") {
    adjustments.push({ label: "Возраст 1–2 года", flo: 0.90, fhi: 1.00 });
  } else if (a.age === "gt5") {
    upFactors.push("Бизнес работает больше 5 лет — проверенная история");
  }
  if (a.reputation === "good") {
    adjustments.push({ label: "Репутация и постоянные клиенты", flo: 1.05, fhi: 1.10 });
    upFactors.push("База постоянных клиентов и хорошая репутация");
  } else if (a.reputation === "bad") {
    adjustments.push({ label: "Негативная репутация", flo: 0.85, fhi: 0.95 });
    downFactors.push("Есть претензии или негативные отзывы");
    advice.push({
      title: "Отработайте негативные отзывы и претензии",
      detail: "Закройте жалобы, исправьте причины, соберите свежие положительные отзывы. Покупатель проверяет карты и соцсети — это его первая проверка",
      gainLo: 10, gainHi: 15, effort: 1, time: "1–2 месяца",
    });
  }
  if (a.employees === "manager") {
    upFactors.push("Есть управляющий — операционка не завязана на владельца");
  }

  let kLo = 1;
  let kHi = 1;
  for (const adj of adjustments) {
    kLo *= adj.flo;
    kHi *= adj.fhi;
  }

  // Защитные ограничения: риски не вычитают больше 58%, премии не поднимают более чем в 2,2 раза
  if (kLo < KLO_FLOOR) {
    kLo = KLO_FLOOR;
    assumptions.push("Суммарный дисконт за риски ограничен 58% — дальше цена держится на активах и ликвидности, а не на скидках");
  }
  if (kHi > KHI_CAP) {
    kHi = KHI_CAP;
    assumptions.push("Суммарная премия ограничена ×2,2 — бонусы за рост и репутацию не складываются бесконечно");
  }

  // Мультипликаторный результат
  let lo = baseLo * kLo;
  let hi = baseHi * kHi;

  // ===== Шаг 4. Активы и долги =====
  const assets =
    (a.equipment || 0) + (a.inventory || 0) + (a.transport || 0) +
    (a.lease === "own" ? a.premisesValue || 0 : 0);
  const debts = (a.debts || 0) + (a.leasingDebt || 0);
  lo += assets - debts;
  hi += assets - debts;

  if (a.leasingDebt > 0) {
    downFactors.push(`Лизинг и кредиты на технику ${fmtRub(a.leasingDebt)} — обязательство, вычтено из цены`);
    flags.push({ level: "yellow", text: "Техника в лизинге не входит в цену сделки: остаток платежей вычтен из стоимости" });
  }
  if (assets > 0) {
    upFactors.push(`В стоимость включены активы на ${fmtRub(assets)}`);
  }
  if (a.debts > 0) {
    downFactors.push(`Долги ${fmtRub(a.debts)} вычтены из цены`);
    flags.push({ level: "yellow", text: "У бизнеса есть долги — перед сделкой нужна сверка с кредиторами и налоговой" });
    advice.push({
      title: "Погасите мелкие долги до выставления на продажу",
      detail: "Чистый бизнес без обременений продается быстрее и без «проверочных» скидок: покупатель закладывает на скрытые долги запас 10–15%",
      gainLo: 5, gainHi: 10, effort: 1, time: "1 месяц",
    });
  }
  if (a.lease === "own" && !a.premisesValue) {
    assumptions.push("Помещение ваше, но стоимость не указана — оцените его по похожим объектам: это сильно влияет на итог");
  }

  // Нижняя граница: не ниже активов за вычетом долгов
  const floor = Math.max(0, assets - debts);
  lo = Math.max(lo, floor);
  hi = Math.max(hi, lo + 1);

  const multLo = round10k(lo);
  const multHi = round10k(hi);
  const mid = (multLo + multHi) / 2;

  // ===== Шаг 5. DCF — проверочный метод =====
  const { g, label: gLabel } = growthPath(a.trend);
  let r = 0.25;
  if (a.ownerDep === "full") r += 0.03;
  if (a.sourceDep === "critical") r += 0.03;
  if (a.trend === "fastDown") r += 0.02;
  if (a.scenario === "theirs" && a.docsConfirmed === false) r += 0.02;
  if (a.age === "lt1") r += 0.02;
  r = Math.min(r, 0.35);
  const profitMid = (profitLo + profitHi) / 2;
  const dcfPoint = dcfValue(profitMid, g, r, ind.multLo);
  const dcfLo = dcfValue(profitLo, g, r, ind.multLo);
  const dcfHi = dcfValue(profitHi, g, r, ind.multLo);

  // ===== Шаг 6. Чистые активы (ликвидационная планка) =====
  const liquidation = Math.max(0, assets * LIQ_HAIRCUT - debts);

  // ===== Метрики =====
  const paybackYears = profitMid > 0 ? mid / profitMid : null;
  const revenueMultiple = a.revenue > 0 ? mid / a.revenue : null;

  // ===== Окупаемость на границах и вердикт =====
  const pbLo = profitMid > 0 ? multLo / profitMid : null;
  const pbHi = profitMid > 0 ? multHi / profitMid : null;
  let paybackVerdict: string | null = null;
  if (pbHi !== null) {
    const norm = ind.payback;
    const pbHiS = pbHi.toFixed(1).replace(".", ",");
    if (pbHi <= norm[1]) {
      paybackVerdict = `Даже по верхней границе покупатель возвращает деньги за ~${pbHiS} лет — быстро для отрасли (норма ${num2(norm[0])}–${num2(norm[1])} лет)`;
    } else if (pbHi > norm[1] * 1.35) {
      paybackVerdict = `По верхней границе окупаемость ~${pbHiS} лет — заметно дольше нормы отрасли (${num2(norm[0])}–${num2(norm[1])}). Верхнюю цену без подтверждённой прибыли покупатель не примет`;
    } else {
      paybackVerdict = `Окупаемость в пределах нормы отрасли (${num2(norm[0])}–${num2(norm[1])} лет)`;
    }
  }

  // ===== Чувствительность: что если прибыль изменится =====
  const sensitivity: SensitivityRow[] = [-0.2, -0.1, 0.1, 0.2].map((f) => {
    const loS = Math.max(floor, profitLo * (1 + f) * ind.multLo * kLo + assets - debts);
    const hiS = Math.max(loS + 1, profitHi * (1 + f) * ind.multHi * kHi + assets - debts);
    const loR = round10k(loS);
    const hiR = round10k(hiS);
    return {
      label: `${f > 0 ? "+" : "−"}${Math.abs(f * 100)}% к прибыли`,
      lo: loR,
      hi: hiR,
      mid: (loR + hiR) / 2,
    };
  });

  // ===== Сравнение со стоимостью открытия с нуля =====
  let startupCompare: ValuationResult["startupCompare"] = null;
  if (a.startupCost > 0) {
    const ratio = mid / a.startupCost;
    if (ratio < 0.8) {
      startupCompare = {
        kind: "below",
        text: `Средняя цена (${fmtMln(mid)}) ниже затрат на открытие такого же дела с нуля (${fmtMln(a.startupCost)}). Для покупателя это аргумент для торга; для продавца — сигнал, что без прибыли и активов цена уйдёт вниз`,
      };
    } else if (ratio > 1.5) {
      startupCompare = {
        kind: "premium",
        text: `Премия за готовый бизнес ~${Math.round((ratio - 1) * 100)}% к открытию с нуля (${fmtMln(a.startupCost)}). Это нормально: покупатель экономит время, клиентов и ошибки старта. Покажите ему, сколько месяцев он экономит`,
      };
    } else {
      startupCompare = {
        kind: "similar",
        text: `Цена сопоставима с открытием такого же дела с нуля (${fmtMln(a.startupCost)}): покупатель получает бизнес без риска стартового периода — это и есть ваша премия`,
      };
    }
  }

  // ===== Сравнение с ценой объявления =====
  let comparison: Comparison | null = null;
  if (a.scenario === "theirs" && a.askingPrice > 0) {
    if (a.askingPrice < multLo) {
      comparison = {
        kind: "below",
        title: "Цена ниже расчётного диапазона",
        text: "Такое бывает, когда продавец спешит или скрывает проблемы: долги, потерю помещения, уход ключевого клиента. Проверьте всё дважды перед сделкой",
      };
    } else if (a.askingPrice <= multHi) {
      const pos = Math.round(((a.askingPrice - multLo) / Math.max(1, multHi - multLo)) * 100);
      comparison = {
        kind: "ok",
        title: "Цена попадает в расчётный диапазон",
        text: `Объявление адекватно расчёту: внутри диапазона оно стоит ближе к ${pos > 50 ? "верхней" : "нижней"} границе. Всё равно запросите подтверждение прибыли и проведите проверку по чек-листу`,
      };
    } else {
      const over = Math.round((a.askingPrice / multHi - 1) * 100);
      comparison = {
        kind: over <= 30 ? "trade" : "risk",
        title: over <= 30
          ? `Цена выше диапазона на ${over}% — есть пространство торга`
          : `Цена выше диапазона на ${over}% — высокий риск переплаты`,
        text: over <= 30
          ? `Торгуйтесь от верхней границы расчёта (${fmtMln(multHi)}). Цель — увести цену в диапазон. До сделки запросите выписку по счёту за 12 месяцев`
          : "Без серьёзных обоснований (подтверждённая прибыль, активы, долгосрочный контракт) от такой покупки лучше отказаться",
      };
    }
  }

  // ===== Вердикт по цели =====
  let purposeNote = "";
  let bankNote: string | null = null;
  if (a.scenario === "mine") {
    switch (a.purpose) {
      case "sell":
        purposeNote = `Стратегия продажи: объявляйте цену у верхней границы (${fmtMln(multHi)}), нижняя (${fmtMln(multLo)}) — ваш предел для торга. Ниже ликвидационной планки активов (${fmtMln(Math.max(0, assets - debts))}) продавать нет смысла — выгоднее закрыться`;
        advice.push({
          title: "Соберите пакет документов для покупателя",
          detail: "Выписка за 12 месяцев, договор аренды, штатное расписание, инструкции, реестр клиентов. Готовый пакет ускоряет сделку в разы и снимает «проверочные» скидки",
          gainLo: 5, gainHi: 10, effort: 1, time: "1–2 недели",
        });
        break;
      case "bank":
        purposeNote = `Банк оценивает не рыночную цену, а подтверждённый стабильный доход. Ваш рыночный диапазон: ${fmtMln(multLo)} — ${fmtMln(multHi)}, но сильность заявки определяется прибылью по документам: ${fmtRub(profitMid)} в год`;
        bankNote = [
          "Что банк признает доходом: чистая прибыль по выписке и отчётности за 12–24 месяца, официально оформленная зарплата владельца, стабильные поступления без кассовых разрывов",
          "Чек-лист: закройте «серые» изъятия из кассы, оформите зарплату/дивиденды, покажите ровные поступления за 12 месяцев, подготовьте прогноз денежного потока",
        ];
        break;
      case "inherit":
        purposeNote = `Справедливая стоимость для раздела между наследниками: ${fmtMln(multLo)} — ${fmtMln(multHi)}. Делим по средней цене (${fmtMln(mid)}) — она честнее для всех сторон, чем край диапазона`;
        break;
      default:
        purposeNote = `Теперь вы понимаете, из чего складывается цена дела: ${fmtMln(multLo)} — ${fmtMln(multHi)}. Самые дешёвые действия с наибольшим эффектом — в плане ниже`;
        advice.push({
          title: "Соберите пакет документов заранее",
          detail: "Даже если продавать не планируете: оценка «с документами» всегда выше. Раз в год обновляйте выписку, реестр клиентов и инструкции",
          gainLo: 5, gainHi: 10, effort: 1, time: "1–2 недели",
        });
    }
  } else {
    purposeNote = `Перед сделкой пройдите чек-лист проверки ниже: каждый пункт — это деньги, которые вы не потеряете`;
  }

  // ===== Микробизнес: ликвидность =====
  let liquidityNote: string | null = null;
  if (a.employees === "solo" && assets - debts <= 100_000 && a.scenario === "mine") {
    liquidityNote = "Честно: дело, завязанное на одного человека и без активов, — малоликвидный актив. По сути вы продаёте клиентскую базу и репутацию. Реальный сценарий — «продажа с мастером»: вы работаете с новым владельцем 2–3 месяца и передаёте клиентов. Оценку это не повышает, но делает продажу возможной";
    downFactors.push("Микробизнес без активов: продать можно только вместе с мастером (переходное сопровождение)");
  }

  // ===== Флаги для покупателя =====
  if (a.scenario === "theirs") {
    if (a.trend === "fastDown") flags.push({ level: "red", text: "Выручка падает — до сделки выясните причину: рынок, конкурент, потеря локации" });
    if (a.sourceDep === "critical") flags.push({ level: "red", text: "Один источник даёт большую часть оборота — спросите, что будет при его потере" });
    if (a.ownerDep === "full") flags.push({ level: "yellow", text: "Бизнес держится на владельце — требуйте сопровождение основателя 3–6 месяцев после сделки" });
    if (a.debts > 0) flags.push({ level: "yellow", text: "Долги вычтены из расчёта — запросите сверку с кредиторами и налоговой" });
  }

  // ===== Чек-лист покупателя =====
  const buyerChecklist = a.scenario === "theirs" ? [
    "Выписка по счёту за 12 месяцев — сверить с заявленной прибылью (это главный пункт)",
    "Причина продажи: спросите прямо и проверьте косвенно (аренда, возраст, здоровье, новый проект)",
    "Договор аренды: срок, ставка, индексация, право передачи бизнесу новому владельцу",
    "Сверка долгов: налоговая, поставщики, зарплаты сотрудников, штрафы площадок",
    "Кто держит отношения с клиентами и аккаунты: что физически переходит при сделке",
    "Юрформа: ИП или ООО, что с кассой, сайтом, соцсетями и брендом",
    "Техника в лизинге или кредите: остаток платежей и кто платит после продажи",
    "Штат: кто ключевой, кто заменяем, зарплатные долги",
  ] : [];

  // ===== План действий: расчёт потенциала =====
  advice.sort((x, y) => y.gainHi - x.gainHi);
  const gainSum = advice.reduce((s, it) => s + it.gainHi, 0);
  const damped = Math.min(gainSum * 0.6, 80); // эффекты не складываются линейно
  const advicePotential = { from: mid, to: mid * (1 + damped / 100) };

  // ===== Свод методов =====
  const methods: MethodRow[] = [
    {
      label: "Мультипликаторный (основной)",
      formula: `Прибыль × ${num2(ind.multLo)}–${num2(ind.multHi)} × корректировки ${num2(kLo)}–${num2(kHi)} + активы − долги`,
      value: fmtRangeMln(multLo, multHi),
      note: "Метод рынка малого бизнеса: сколько годовых прибылей платят за готовое дело",
    },
    {
      label: "Дисконтирование потоков (DCF)",
      formula: `5 лет прогноза, ставка ${pct(r)}, рост ${gLabel}, выход ×${num2(ind.multLo)}`,
      value: fmtMln(dcfPoint),
      note: "Проверка сверху: сколько стоят будущие деньги сегодня. Если DCF заметно выше диапазона — у дела хороший запас прочности",
    },
    {
      label: "Чистые активы (ликвидационная планка)",
      formula: `Активы ${fmtRub(assets)} × 0,85 − долги ${fmtRub(debts)}`,
      value: fmtMln(liquidation),
      note: "Сколько выручено, если просто продать всё и закрыться. Цена бизнеса ниже этой планки не имеет смысла",
    },
    {
      label: "Окупаемость при средней цене",
      formula: `Средняя цена ${fmtMln(mid)} ÷ прибыль ${fmtRub(profitMid)}`,
      value: paybackYears !== null ? `≈ ${paybackYears.toFixed(1).replace(".", ",")} лет` : "—",
      note: `Типичная окупаемость в отрасли: ${num2(ind.payback[0])}–${num2(ind.payback[1])} лет`,
    },
  ];

  // ===== Разбор по формулам =====
  const adjText = adjustments.length
    ? adjustments.map((x) => `${x.label} ×${num2(x.flo)}…${num2(x.fhi)}`).join("; ")
    : "существенных корректировок нет";
  const formulaSteps: FormulaStep[] = [
    { title: "Шаг 1. Нормализация прибыли", lines: step1Lines },
    {
      title: "Шаг 2. Базовый диапазон по множителю отрасли",
      lines: [
        `V = P × ${num2(ind.multLo)} … P × ${num2(ind.multHi)}`,
        `V = ${fmtRub(profitLo)} × ${num2(ind.multLo)} = ${fmtRub(baseLo)} … ${fmtRub(profitHi)} × ${num2(ind.multHi)} = ${fmtRub(baseHi)}`,
      ],
    },
    { title: "Шаг 3. Корректировки на риски", lines: [adjText, `Итоговый коэффициент: k = ${num2(kLo)} … ${num2(kHi)}`] },
    {
      title: "Шаг 4. Активы и долги",
      lines: [
        `Активы = оборудование ${fmtRub(a.equipment || 0)} + товар ${fmtRub(a.inventory || 0)} + транспорт ${fmtRub(a.transport || 0)}${a.lease === "own" ? ` + помещение ${fmtRub(a.premisesValue || 0)}` : ""} = ${fmtRub(assets)}`,
        `Долги и лизинг = ${fmtRub(debts)}`,
        `Итог метода: V = база × k ${assets || debts ? `+ активы − долги` : ""} = ${fmtRangeMln(multLo, multHi)}`,
      ],
    },
    {
      title: "Шаг 5. Проверка DCF (дисконтирование)",
      lines: [
        `Ставка дисконтирования: r = 25% + надбавки за риски = ${pct(r)}`,
        `Прогноз: 5 лет, CF₁ = ${fmtRub(profitMid)}, ${gLabel}`,
        `Терминальная стоимость: TV = CF₅ × ${num2(ind.multLo)} ÷ (1+r)⁵`,
        `V_DCF ≈ ${fmtMln(dcfPoint)} (диапазон ${fmtMln(dcfLo)} — ${fmtMln(dcfHi)})`,
      ],
    },
    {
      title: "Шаг 6. Ликвидационная планка",
      lines: [`V_ликв = активы × 0,85 − долги = ${fmtRub(assets)} × 0,85 − ${fmtRub(debts)} = ${fmtRub(liquidation)}`],
    },
  ];

  // ===== Индекс привлекательности =====
  const scoring = computeScore(a, { paybackYears, netAssets: assets - debts });

  // ===== Торговый план (сценарий «чужое по объявлению») =====
  let negotiation: Negotiation | null = null;
  if (a.scenario === "theirs" && a.askingPrice > 0) {
    if (a.askingPrice < multLo) {
      negotiation = {
        open: "торг не нужен",
        target: fmtMln(a.askingPrice),
        limit: fmtMln(multLo),
        note: "Цена ниже расчётной нижней границы. Сначала двойная проверка: долги, помещение, уход клиента. Причину продажи узнайте первой — и проверьте её",
      };
    } else if (a.askingPrice <= multHi) {
      negotiation = {
        open: fmtMln(multLo),
        target: fmtMln(Math.min(mid, a.askingPrice)),
        limit: fmtMln(a.askingPrice),
        note: "Цена в рынке. Стартуйте от нижней границы расчёта и ведите цену к середине расчётного диапазона — на неё есть аргументы из разбора формул. Выше цены объявления не идти",
      };
    } else {
      negotiation = {
        open: fmtMln(multHi),
        target: fmtMln(mid),
        limit: fmtMln(multHi * 1.05),
        note: `Называйте ${fmtMln(multHi)} как рыночную цену с опорой на расчёт. Выше лимита не идите: переплата не окупится`,
      };
    }
  }

  // ===== Сходимость методов =====
  const consensus: string[] = [];
  if (dcfPoint > multHi * 1.15) {
    consensus.push(`Дисконтирование видит запас: потоки тянут на ${fmtMln(dcfPoint)}, на ${Math.round((dcfPoint / multHi - 1) * 100)}% выше верхней границы. Диапазон консервативен — при подтверждённых цифрах есть место для торга вверх`);
  } else if (dcfPoint < multLo) {
    consensus.push(`Дисконтирование ниже диапазона (${fmtMln(dcfPoint)}): денежные потоки слабые, цена держится на активах и репутации. Растить цену можно только через рост прибыли`);
  } else {
    consensus.push(`Дисконтирование подтверждает диапазон: ${fmtMln(dcfPoint)} попадает внутрь расчётных границ`);
  }
  if (assets > 0) {
    if (liquidation >= multLo * 0.8) {
      consensus.push(`Активы страхуют сделку: даже при провале продажа имущества вернёт ~${fmtMln(liquidation)}`);
    } else if (liquidation < multLo * 0.25) {
      consensus.push(`Активы малы: продажа имущества вернёт лишь ~${fmtMln(liquidation)}, остальное — только репутация и клиенты. Бизнес почти целиком «бумажный»`);
    }
  }

  return {
    mode: "standard",
    lo: multLo,
    hi: multHi,
    mid,
    profitLo: Math.round(profitLo),
    profitHi: Math.round(profitHi),
    profitBasis,
    askingPrice: a.askingPrice || 0,
    baseLo: round10k(baseLo),
    baseHi: round10k(baseHi),
    kLo,
    kHi,
    adjustments,
    assets,
    debts,
    liquidation,
    dcf: { point: dcfPoint, lo: dcfLo, hi: dcfHi, r, gLabel, exitMult: ind.multLo },
    methods,
    formulaSteps,
    paybackYears,
    revenueMultiple,
    upFactors,
    downFactors,
    assumptions,
    comparison,
    purposeNote,
    bankNote,
    liquidityNote,
    startupCompare,
    advice,
    advicePotential: { from: advicePotential.from, to: round10k(advicePotential.to) },
    buyerChecklist,
    flags,
    score: scoring.score,
    grade: scoring.grade,
    gradeLabel: scoring.gradeLabel,
    gradeNote: scoring.gradeNote,
    scoreParts: scoring.parts,
    sensitivity,
    paybackRange: [pbLo, pbHi],
    paybackVerdict,
    negotiation,
    consensus,
    reverse: null,
  };
}

export const DISCLAIMER =
  "Результат носит информационный характер, является ориентировочной прикидкой на основе ваших ответов и не является отчётом об оценке в смысле Федерального закона № 135-ФЗ «Об оценочной деятельности».";
