// Расчётный движок «Оцени бизнес» — v1.1 по итогам тестирования (10 кейсов)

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
}

export const INDUSTRIES: Industry[] = [
  { id: "cafe", label: "Кафе, кофейня, ресторан", multLo: 1.5, multHi: 3.0, marginLo: 0.10, marginHi: 0.15, marginLabel: "10–15%" },
  { id: "retail", label: "Розничный магазин", multLo: 1.5, multHi: 2.5, marginLo: 0.02, marginHi: 0.06, marginLabel: "2–6%" },
  { id: "auto", label: "Автосервис, шиномонтаж, автомойка", multLo: 2.0, multHi: 3.0, marginLo: 0.15, marginHi: 0.25, marginLabel: "15–25%" },
  { id: "beauty", label: "Салон красоты, барбершоп, ногтевая студия", multLo: 1.5, multHi: 2.5, marginLo: 0.10, marginHi: 0.20, marginLabel: "10–20%" },
  { id: "fitness", label: "Фитнес-зал, студия йоги, секция", multLo: 1.5, multHi: 3.0, marginLo: 0.15, marginHi: 0.25, marginLabel: "15–25%" },
  { id: "build", label: "Строительство, ремонт, отделка", multLo: 1.0, multHi: 2.0, marginLo: 0.05, marginHi: 0.12, marginLabel: "5–12%" },
  { id: "marketplace", label: "Интернет-магазин, торговля на маркетплейсах", multLo: 2.0, multHi: 3.5, marginLo: 0.08, marginHi: 0.15, marginLabel: "8–15%" },
  { id: "school", label: "Онлайн-школа, курсы, консультации", multLo: 1.5, multHi: 3.0, marginLo: 0.20, marginHi: 0.35, marginLabel: "20–35%" },
  { id: "delivery", label: "Доставка, логистика, грузоперевозки", multLo: 1.5, multHi: 2.5, marginLo: 0.08, marginHi: 0.15, marginLabel: "8–15%" },
  { id: "other", label: "Другое (универсальный расчёт)", multLo: 1.5, multHi: 2.5, marginLo: 0.08, marginHi: 0.15, marginLabel: "8–15%" },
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
  employees: "solo" | "few" | "team" | "manager" | null;
  reputation: "good" | "neutral" | "bad" | null;
  askingPrice: number;
  docsConfirmed: boolean | null;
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
  employees: null,
  reputation: null,
  askingPrice: 0,
  docsConfirmed: null,
};

export interface ValuationResult {
  lo: number;
  hi: number;
  profitLo: number;
  profitHi: number;
  profitBasis: "confirmed" | "declared" | "revenue";
  assets: number;
  debts: number;
  upFactors: string[];
  downFactors: string[];
  assumptions: string[];
  comparison: { kind: "ok" | "trade" | "risk" | "below"; title: string; text: string } | null;
  purposeNote: string;
}

const DISCONT_30 = 0.70; // прибыль не подтверждена документами

function round10k(x: number): number {
  return Math.max(0, Math.round(x / 10000) * 10000);
}

export function fmtRub(x: number): string {
  return new Intl.NumberFormat("ru-RU").format(Math.round(x)) + " \u20BD";
}

export function fmtMult(x: number): string {
  return x.toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace(",", ",");
}

export function evaluate(a: Answers): ValuationResult {
  const ind = INDUSTRIES.find((i) => i.id === a.industry) ?? INDUSTRIES[9];
  const upFactors: string[] = [];
  const downFactors: string[] = [];
  const assumptions: string[] = [];

  // Шаг 1 — нормализация прибыли
  let profitLo: number;
  let profitHi: number;
  let profitBasis: "confirmed" | "declared" | "revenue" = "confirmed";

  if (a.profitKnown === "profit" && a.profit > 0) {
    profitLo = a.profit;
    profitHi = a.profit;
    if (a.scenario === "theirs" && a.docsConfirmed === false) {
      profitLo *= DISCONT_30;
      profitHi *= DISCONT_30;
      profitBasis = "declared";
      downFactors.push("Прибыль не подтверждена документами — применён дисконт минус 30%");
    }
  } else {
    profitLo = a.revenue * ind.marginLo;
    profitHi = a.revenue * ind.marginHi;
    profitBasis = "revenue";
    assumptions.push(
      `Прибыль оценена по выручке и типичной маржинальности отрасли «${ind.label}» (${ind.marginLabel}). Проверьте цифры по выписке счёта за 12 месяцев`,
    );
    if (a.scenario === "theirs" && a.docsConfirmed === false) {
      profitLo *= DISCONT_30;
      profitHi *= DISCONT_30;
      profitBasis = "declared";
      downFactors.push("Прибыль не подтверждена документами — применён дисконт минус 30%");
    }
  }

  // Шаг 2 — базовый диапазон: прибыль × множитель отрасли
  let lo = profitLo * ind.multLo;
  let hi = profitHi * ind.multHi;

  // Шаг 3 — корректировки
  const factors: Array<[number, number]> = [];

  if (a.salarySeparated === false) {
    factors.push([0.80, 0.80]);
    downFactors.push("Ваша зарплата не выделена из прибыли — часть дохода это ваш труд, а не цена бизнеса");
  }

  if (a.ownerDep === "middle") {
    factors.push([0.85, 0.85]);
    downFactors.push("Бизнес средне зависит от владельца лично");
  } else if (a.ownerDep === "full") {
    factors.push([0.65, 0.80]);
    downFactors.push("Полная зависимость от владельца: без вас дело остановится");
  } else if (a.ownerDep === "none") {
    upFactors.push("Есть управляющий и команда — бизнес работает без владельца");
  }

  if (a.seasonality === "weak") {
    factors.push([0.90, 0.95]);
  } else if (a.seasonality === "strong") {
    factors.push([0.80, 0.90]);
    downFactors.push("Сильная сезонность: часть года бизнес почти не зарабатывает");
  }

  if (a.evenness === "gaps") {
    factors.push([0.90, 0.90]);
    downFactors.push("Бывают месяцы почти без дохода или в минус");
  }

  if (a.trend === "growth") {
    factors.push([1.10, 1.25]);
    upFactors.push("Выручка растёт — покупатель платит за будущее");
  } else if (a.trend === "slowDown") {
    factors.push([0.70, 0.85]);
    downFactors.push("Выручка понемногу падает");
  } else if (a.trend === "fastDown") {
    factors.push([0.65, 0.75]);
    downFactors.push("Выручка падает сильно — рынок уходит или пришёл сильный конкурент");
  }

  if (a.sourceDep === "compensable") {
    factors.push([0.85, 0.95]);
    downFactors.push("Есть зависимость от одного источника (клиент, поставщик, площадка), но её можно компенсировать");
  } else if (a.sourceDep === "critical") {
    factors.push([0.75, 0.90]);
    downFactors.push("Критическая зависимость от одного источника — при потере бизнес просядет");
  }

  if (a.lease === "short") {
    factors.push([0.85, 0.90]);
    downFactors.push("Короткая аренда (до года) или угроза повышения ставки");
  } else if (a.lease === "own") {
    upFactors.push("Собственное помещение — сильный актив");
  } else if (a.lease === "long") {
    upFactors.push("Договор аренды на 3+ года — место гарантировано");
  }

  if (a.age === "lt1") {
    factors.push([0.85, 0.95]);
    downFactors.push("Бизнесу меньше года — покупатели считают его рискованным");
  } else if (a.age === "1to2") {
    factors.push([0.90, 1.00]);
  } else if (a.age === "gt5") {
    upFactors.push("Бизнес работает больше 5 лет — проверенная история");
  }

  if (a.reputation === "good") {
    factors.push([1.05, 1.10]);
    upFactors.push("База постоянных клиентов и хорошая репутация");
  } else if (a.reputation === "bad") {
    factors.push([0.85, 0.95]);
    downFactors.push("Есть претензии или негативные отзывы");
  }

  for (const [flo, fhi] of factors) {
    lo *= flo;
    hi *= fhi;
  }

  // Шаг 4 — активы и долги
  const assets =
    (a.equipment || 0) + (a.inventory || 0) + (a.transport || 0) +
    (a.lease === "own" ? a.premisesValue || 0 : 0);
  const debts = (a.debts || 0) + (a.leasingDebt || 0);

  lo += assets - debts;
  hi += assets - debts;

  if (a.leasingDebt > 0) {
    downFactors.push("Лизинговые платежи — обязательство, которое вычитается из цены");
  }
  if (assets > 0) {
    upFactors.push(`В стоимость включены активы на ${fmtRub(assets)}`);
  }
  if (a.debts > 0) {
    downFactors.push(`Долги ${fmtRub(a.debts)} вычтены из цены`);
  }

  if (a.lease === "own" && !a.premisesValue) {
    assumptions.push("Помещение ваше, но стоимость не указана — оцените его: это сильно влияет на итог");
  }

  // Нижняя граница: не ниже активов за вычетом долгов
  const floor = Math.max(0, assets - debts);
  lo = Math.max(lo, floor);
  hi = Math.max(hi, lo + 1);

  lo = round10k(lo);
  hi = round10k(hi);

  // Шаг 5 — сравнение с ценой объявления (сценарий «чужое»)
  let comparison: ValuationResult["comparison"] = null;
  if (a.scenario === "theirs" && a.askingPrice > 0) {
    if (a.askingPrice < lo) {
      comparison = {
        kind: "below",
        title: "Цена ниже расчётного диапазона",
        text: "Такое бывает, когда продавец спешит или скрывает проблемы: долги, потерю помещения, уход ключевого клиента. Проверьте всё дважды перед сделкой",
      };
    } else if (a.askingPrice <= hi) {
      comparison = {
        kind: "ok",
        title: "Цена попадает в расчётный диапазон",
        text: "Объявление адекватно расчёту. Всё равно запросите подтверждение прибыли и проведите проверку документов",
      };
    } else {
      const over = Math.round((a.askingPrice / hi - 1) * 100);
      comparison = {
        kind: over <= 30 ? "trade" : "risk",
        title: over <= 30
          ? `Цена выше диапазона на ${over}% — есть пространство торга`
          : `Цена выше диапазона на ${over}% — высокий риск переплаты`,
        text: over <= 30
          ? "Торгуйтесь от верхней границы расчётного диапазона. До сделки запросите выписку по счёту за 12 месяцев"
          : "Без серьёзных обоснований (подтверждённая прибыль, активы, контракт) от такой покупки лучше отказаться",
      };
    }
  }

  // Заметка по цели оценки
  let purposeNote = "";
  if (a.scenario === "mine") {
    switch (a.purpose) {
      case "sell":
        purposeNote = "От какой цифры торговаться: начинайте с верхней границы диапазона, нижняя — ваш запас для торга. Дешевле, чем стоит дело «под ключ» (активы), продавать нет смысла";
        break;
      case "bank":
        purposeNote = "Банк оценивает подтверждённый стабильный доход, а не рыночную цену. Оформите зарплату официально и покажите чистую прибыль за 12 месяцев — это сильнее повышает шансы на кредит, чем сама оценка";
        break;
      case "inherit":
        purposeNote = "Это справедливая стоимость для раздела между наследниками. Юридическую оценку недвижимости и долей делает профессиональный оценщик — используйте этот диапазон как ориентир перед его визитом";
        break;
      default:
        purposeNote = "Теперь вы понимаете, из чего складывается цена вашего дела. Самые дешёвые действия с наибольшим эффектом: продлить аренду, снизить зависимость от владельца, подтвердить прибыль документами";
    }
  } else {
    purposeNote = "Перед сделкой: выписка по счёту за 12 месяцев, договор аренды, сверка долгов и условий с площадкой или ключевыми клиентами";
  }

  return {
    lo,
    hi,
    profitLo: Math.round(profitLo),
    profitHi: Math.round(profitHi),
    profitBasis,
    assets,
    debts,
    upFactors,
    downFactors,
    assumptions,
    comparison,
    purposeNote,
  };
}

export const DISCLAIMER =
  "Результат носит информационный характер, является ориентировочной прикидкой на основе ваших ответов и не является отчётом об оценке в смысле Федерального закона № 135-ФЗ «Об оценочной деятельности».";
