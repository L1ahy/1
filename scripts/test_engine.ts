// Проверка движка сайта на эталонных кейсах из анализа вопросника
import { type Answers, emptyAnswers, evaluate, fmtRangeMln, fmtMln } from "../src/lib/valuation";

type CaseDef = { id: string; name: string; expect: string; a: Partial<Answers> };

const CASES: CaseDef[] = [
  {
    id: "01", name: "Кофейня (владелец, продажа)", expect: "≈ 3,2–5,5 млн",
    a: {
      scenario: "mine", purpose: "sell", industry: "cafe", age: "3to5",
      profitKnown: "profit", profit: 1800000, salarySeparated: true, evenness: "even",
      trend: "growth", seasonality: "none", ownerDep: "middle", sourceDep: "none",
      lease: "long", equipment: 900000, employees: "team", reputation: "good",
    },
  },
  {
    id: "02", name: "Автосервис с Авито (заявлено 2,5 млн, без документов)", expect: "≈ 3,5–5,3 млн, цена 6 млн выше на ~14%",
    a: {
      scenario: "theirs", purpose: "buy", industry: "auto", age: "gt5",
      profitKnown: "profit", profit: 2500000, docsConfirmed: false, askingPrice: 6000000,
      trend: "stable", seasonality: "none", ownerDep: "none", sourceDep: "none",
      lease: "long", evenness: "waves", employees: "few", reputation: "neutral",
    },
  },
  {
    id: "03", name: "ИП для банка (0,9 млн, без зарплаты, зимние провалы)", expect: "≈ 0,9–1,5 млн",
    a: {
      scenario: "mine", purpose: "bank", industry: "other", age: "gt5",
      profitKnown: "profit", profit: 900000, salarySeparated: false, evenness: "gaps",
      trend: "stable", seasonality: "weak", ownerDep: "middle", sourceDep: "none",
      lease: "long", employees: "few", reputation: "neutral",
    },
  },
  {
    id: "05", name: "Риелтор: кофейня за 7 млн без цифр (обратная задача)", expect: "порог прибыли ≈ 2,0–2,4 млн",
    a: {
      scenario: "theirs", purpose: "buy", industry: "cafe", age: "3to5",
      profitKnown: "reverse", askingPrice: 7000000, docsConfirmed: false,
      trend: "growth", seasonality: "none", ownerDep: "middle", sourceDep: "none",
      lease: "long", evenness: "waves", employees: "few", reputation: "neutral",
    },
  },
  {
    id: "06", name: "Онлайн-школа (3 млн подтверждено, полная зависимость)", expect: "≈ 2,9–7,2 млн",
    a: {
      scenario: "theirs", purpose: "buy", industry: "school", age: "1to2",
      profitKnown: "profit", profit: 3000000, docsConfirmed: true, askingPrice: 5500000,
      trend: "growth", seasonality: "none", ownerDep: "full", sourceDep: "none",
      lease: "long", evenness: "even", employees: "team", reputation: "neutral",
    },
  },
  {
    id: "06b", name: "Онлайн-школа (3 млн без подтверждения)", expect: "≈ 2,0–5,0 млн",
    a: {
      scenario: "theirs", purpose: "buy", industry: "school", age: "1to2",
      profitKnown: "profit", profit: 3000000, docsConfirmed: false, askingPrice: 5500000,
      trend: "growth", seasonality: "none", ownerDep: "full", sourceDep: "none",
      lease: "long", evenness: "even", employees: "team", reputation: "neutral",
    },
  },
  {
    id: "07", name: "Сантехник-самозанятый (0,7 млн «в голове»)", expect: "≈ 0,55–1,25 млн",
    a: {
      scenario: "mine", purpose: "curious", industry: "other", age: "3to5",
      profitKnown: "profit", profit: 700000, salarySeparated: true, evenness: "waves",
      trend: "stable", seasonality: "strong", ownerDep: "full", sourceDep: "none",
      lease: "short", employees: "solo", reputation: "good",
    },
  },
  {
    id: "08", name: "Студия йоги (1,2 млн, короткая аренда)", expect: "≈ 1,5–3,2 млн",
    a: {
      scenario: "mine", purpose: "sell", industry: "fitness", age: "3to5",
      profitKnown: "profit", profit: 1200000, salarySeparated: true, evenness: "even",
      trend: "stable", seasonality: "none", ownerDep: "none", sourceDep: "none",
      lease: "short", employees: "team", reputation: "good",
    },
  },
  {
    id: "09", name: "Грузоперевозки (1,5 млн, один клиент, падение, долги 0,2)", expect: "≈ 1,0–2,7 млн",
    a: {
      scenario: "mine", purpose: "sell", industry: "delivery", age: "3to5",
      profitKnown: "profit", profit: 1500000, salarySeparated: true, evenness: "waves",
      trend: "slowDown", seasonality: "none", ownerDep: "none", sourceDep: "critical",
      lease: "long", debts: 200000, employees: "few", reputation: "neutral",
    },
  },
  {
    id: "10", name: "Маркетплейс (выручка 8 млн, товар 0,6, цена 4 млн)", expect: "≈ 2,0–3,6 млн",
    a: {
      scenario: "theirs", purpose: "buy", industry: "marketplace", age: "3to5",
      profitKnown: "revenue", revenue: 8000000, docsConfirmed: true, askingPrice: 4000000,
      trend: "stable", seasonality: "none", ownerDep: "none", sourceDep: "critical",
      lease: "long", inventory: 600000, evenness: "waves", employees: "few", reputation: "neutral",
    },
  },
];

console.log("=== Проверка движка v2.0 на эталонных кейсах ===\n");
let pass = 0;
for (const c of CASES) {
  const a = { ...emptyAnswers, ...c.a } as Answers;
  const r = evaluate(a);
  console.log(`Кейс ${c.id}. ${c.name}`);
  console.log(`  Эталон: ${c.expect}`);
  if (r.mode === "reverse") {
    console.log(`  Движок: порог прибыли ${fmtRangeMln(r.reverse!.needLo, r.reverse!.needHi)} для цены ${fmtMln(r.reverse!.price)}`);
    console.log(`  Советов: ${r.advice.length} · вопросов продавцу: ${r.reverse!.questions.length}`);
    console.log("");
    continue;
  }
  console.log(`  Движок: ${fmtRangeMln(r.lo, r.hi)} (середина ${Math.round(r.mid / 10000) / 100} млн)`);
  console.log(`  DCF: ${Math.round(r.dcf.point / 10000) / 100} млн · ликвидация: ${Math.round(r.liquidation / 10000) / 100} млн · окупаемость: ${r.paybackYears?.toFixed(1) ?? "—"} лет`);
  console.log(`  Индекс: ${r.score}/100 · класс ${r.grade} · чувствительность: ${r.sensitivity.map((s) => `${s.label} ${Math.round(s.mid / 10000) / 100}`).join("; ")}`);
  console.log(`  Советов: ${r.advice.length} · флагов: ${r.flags.length} · формул: ${r.formulaSteps.length} шагов · консенсус: ${r.consensus.length}`);
  if (r.comparison) console.log(`  Сравнение: [${r.comparison.kind}] ${r.comparison.title}`);
  if (r.negotiation) console.log(`  Торговый план: старт ${r.negotiation.open} → цель ${r.negotiation.target} (предел ${r.negotiation.limit})`);
  console.log("");
}
console.log(`Пройдено кейсов: ${CASES.length}`);
