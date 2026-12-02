'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft, ArrowRight, Banknote, Building2, Calculator, ClipboardList,
  Play, RotateCcw, ShieldAlert, Store,
} from "lucide-react";
import {
  type Answers, type Purpose, emptyAnswers, evaluate, DISCLAIMER,
} from "@/lib/valuation";
import { INDUSTRIES } from "@/lib/valuation";
import { Q, OptionList, MoneyInput, ACCENT } from "@/components/valuation/controls";
import { ResultView, ReportSheet } from "@/components/valuation/result-view";

const BG = "bg-[#0B1424]";
const CARD = "bg-[#111D31] border-[#1E2D47]";

const STORAGE_KEY = "ocenibiznes-answers-v2";

// Чтение черновика из localStorage без setState в эффекте
function subscribeStorage(cb: () => void): () => void {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}
function readStorage(): string {
  try { return window.localStorage.getItem(STORAGE_KEY) ?? ""; } catch { return ""; }
}

// ---------- Демо-кейсы (из тестирования вопросника на 10 кейсах) ----------

type Preset = { id: string; title: string; desc: string; a: Partial<Answers> };

const DEMO_CASES: Preset[] = [
  {
    id: "cafe",
    title: "Кофейня",
    desc: "владелец, продажа · рост и репутация — плюсы",
    a: {
      scenario: "mine", purpose: "sell", industry: "cafe", age: "3to5",
      profitKnown: "profit", profit: 1800000, salarySeparated: true, evenness: "even",
      trend: "growth", seasonality: "none", ownerDep: "middle", sourceDep: "none",
      lease: "long", equipment: 900000, employees: "team", reputation: "good",
    },
  },
  {
    id: "auto",
    title: "Автосервис с Авито",
    desc: "проверка цены 6 млн · дисконт −30%",
    a: {
      scenario: "theirs", purpose: "buy", industry: "auto", age: "gt5",
      profitKnown: "profit", profit: 2500000, docsConfirmed: false, askingPrice: 6000000,
      trend: "stable", seasonality: "none", ownerDep: "none", sourceDep: "none",
      lease: "long", evenness: "waves", employees: "few", reputation: "neutral",
    },
  },
  {
    id: "school",
    title: "Онлайн-школа",
    desc: "инвестор · красный флаг владельца",
    a: {
      scenario: "theirs", purpose: "buy", industry: "school", age: "1to2",
      profitKnown: "profit", profit: 3000000, docsConfirmed: true, askingPrice: 5500000,
      trend: "growth", seasonality: "none", ownerDep: "full", sourceDep: "none",
      lease: "long", evenness: "even", employees: "team", reputation: "neutral",
    },
  },
  {
    id: "mpl",
    title: "Магазин на маркетплейсе",
    desc: "проверка цены 4 млн · оценка по выручке",
    a: {
      scenario: "theirs", purpose: "buy", industry: "marketplace", age: "3to5",
      profitKnown: "revenue", revenue: 8000000, docsConfirmed: true, askingPrice: 4000000,
      trend: "stable", seasonality: "none", ownerDep: "none", sourceDep: "critical",
      lease: "long", inventory: 600000, evenness: "waves", employees: "few", reputation: "neutral",
    },
  },
];

const PURPOSE_LABELS: Record<Purpose, string> = {
  sell: "продажа",
  buy: "покупка по объявлению",
  bank: "оценка для банка",
  inherit: "наследство, раздел",
  curious: "для себя",
};

const PURPOSES_MINE = [
  { v: "sell" as const, label: "Хочу продать бизнес и понять справедливую цену" },
  { v: "bank" as const, label: "Нужна для банка, кредита или инвестора" },
  { v: "inherit" as const, label: "Наследство, развод или раздел имущества" },
  { v: "curious" as const, label: "Просто хочу понять, сколько стоит моё дело" },
];

const STEPS_MINE = ["О бизнесе", "Деньги", "Риски", "Активы", "Команда"];
const STEPS_THEIRS = ["О бизнесе", "Деньги", "Риски", "Активы", "Объявление"];

export default function Home() {
  const [stage, setStage] = useState<"welcome" | "wizard" | "result">("welcome");
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>(emptyAnswers);

  const savedRaw = useSyncExternalStore(subscribeStorage, readStorage, () => "");
  const saved = useMemo(() => {
    if (!savedRaw) return null;
    try {
      const p = JSON.parse(savedRaw) as { a: Answers; step: number };
      return p?.a?.industry ? p : null;
    } catch { return null; }
  }, [savedRaw]);

  // Автосохранение черновика в визарде
  useEffect(() => {
    if (stage !== "wizard") return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ a, step })); } catch { /* игнорируем */ }
  }, [a, step, stage]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((p) => ({ ...p, [k]: v }));

  const steps = a.scenario === "theirs" ? STEPS_THEIRS : STEPS_MINE;
  const res = useMemo(() => (stage === "result" ? evaluate(a) : null), [stage, a]);

  function start(scenario: "mine" | "theirs") {
    setA({ ...emptyAnswers, scenario, purpose: scenario === "theirs" ? "buy" : null });
    setStep(0);
    setStage("wizard");
  }

  function startPreset(p: Preset) {
    setA({ ...emptyAnswers, ...p.a });
    setStep(0);
    setStage("wizard");
  }

  function restart() {
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* игнорируем */ }
    setA(emptyAnswers);
    setStep(0);
    setStage("welcome");
  }

  function canNext(): string | null {
    if (step === 0) {
      if (!a.industry || !a.age) return "Заполните все вопросы этого шага";
      if (a.scenario === "mine" && !a.purpose) return "Выберите, зачем вам оценка";
    }
    if (step === 1) {
      if (!a.profitKnown) return "Выберите, что вы знаете о деньгах бизнеса";
      if (a.profitKnown === "profit" && a.profit <= 0) return "Укажите прибыль за год";
      if (a.profitKnown === "revenue" && a.revenue <= 0) return "Укажите выручку за год";
      if (a.scenario === "mine" && a.salarySeparated === null) return "Ответьте про зарплату";
      if (!a.evenness) return "Оцените ровность дохода по месяцам";
    }
    if (step === 2) {
      if (!a.trend || !a.seasonality || !a.ownerDep || !a.sourceDep) return "Заполните все вопросы этого шага";
    }
    if (step === 3) {
      if (!a.lease) return "Выберите вариант по помещению";
      if (a.lease === "own" && !a.premisesValue) return "Помещение своё — укажите его рыночную стоимость (это сильно влияет на итог)";
    }
    if (step === 4) {
      if (a.scenario === "mine") {
        if (!a.employees || !a.reputation) return "Заполните вопросы о команде и репутации";
      } else {
        if (a.askingPrice <= 0) return "Укажите цену из объявления";
        if (a.docsConfirmed === null) return "Ответьте, подтверждает ли продавец цифры документами";
      }
    }
    return null;
  }

  const err = canNext();

  function next() {
    if (err) return;
    if (step < steps.length - 1) setStep(step + 1);
    else setStage("result");
  }

  const icons = [Store, Banknote, ShieldAlert, Building2, ClipboardList];
  const industryLabel = INDUSTRIES.find((i) => i.id === a.industry)?.label ?? "—";
  const scenarioLabel = a.scenario === "mine" ? "Моё дело" : "Чужое по объявлению";
  const purposeLabel = a.purpose ? PURPOSE_LABELS[a.purpose] : "—";

  // ---------- Приветствие ----------

  if (stage === "welcome") {
    return (
      <main className={`${BG} min-h-screen flex flex-col text-slate-100`}>
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-2xl">
            <div className="text-center">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#24344F] bg-[#111D31] px-4 py-1.5 text-[13px] text-[#9FB2CE]">
                <Calculator className="h-4 w-4" style={{ color: ACCENT }} />
                Три метода расчёта · разбор по формулам · план действий
              </div>
              <h1 className="mt-6 text-4xl sm:text-5xl font-bold tracking-tight">
                Сколько стоит <span style={{ color: ACCENT }}>ваш бизнес</span>?
              </h1>
              <p className="mt-4 text-[16px] text-[#9FB2CE] leading-relaxed">
                Ответьте на простые вопросы — получите диапазон цены по мультипликаторному методу,
                проверку дисконтированием, список факторов, план повышения цены и советы перед сделкой.
                Без экономических терминов.
              </p>
            </div>

            {saved && (
              <button
                type="button"
                onClick={() => { setA(saved.a); setStep(saved.step); setStage("wizard"); }}
                className="mt-8 flex w-full items-center gap-3 rounded-2xl border border-[#4C8DFF]/40 bg-[#4C8DFF]/10 p-4 text-left"
              >
                <Play className="h-5 w-5 shrink-0 text-[#4C8DFF]" />
                <span className="text-[14px]">
                  Продолжить прошлую оценку:{" "}
                  <span className="font-semibold">{INDUSTRIES.find((i) => i.id === saved.a.industry)?.label}</span>
                  {" "}· шаг {saved.step + 1}
                </span>
              </button>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => start("mine")}
                className="rounded-2xl border border-[#24344F] bg-[#111D31] p-6 text-left transition-colors hover:border-[#4C8DFF]"
              >
                <Store className="h-7 w-7" style={{ color: ACCENT }} />
                <h2 className="mt-4 text-[18px] font-semibold">Моё дело</h2>
                <p className="mt-2 text-[13.5px] text-[#7C93B4] leading-relaxed">
                  Оценить свой бизнес: перед продажей, для банка, для раздела имущества или просто «для себя»
                </p>
              </button>
              <button
                type="button"
                onClick={() => start("theirs")}
                className="rounded-2xl border border-[#24344F] bg-[#111D31] p-6 text-left transition-colors hover:border-[#4C8DFF]"
              >
                <ClipboardList className="h-7 w-7" style={{ color: ACCENT }} />
                <h2 className="mt-4 text-[18px] font-semibold">Чужое по объявлению</h2>
                <p className="mt-2 text-[13.5px] text-[#7C93B4] leading-relaxed">
                  Проверить объявление о продаже: не завышена ли цена, какие риски и как торговаться
                </p>
              </button>
            </div>

            <div className="mt-8">
              <p className="text-center text-[13px] font-semibold text-[#9FB2CE]">
                Или проверьте расчёт на готовых примерах
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {DEMO_CASES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => startPreset(p)}
                    className="rounded-xl border border-[#24344F] bg-[#0E1830] px-4 py-3 text-left transition-colors hover:border-[#3A5480]"
                  >
                    <span className="text-[13.5px] font-semibold text-slate-100">{p.title}</span>
                    <span className="mt-0.5 block text-[12px] text-[#7C93B4]">{p.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-8 text-center text-[12.5px] text-[#56698A]">
              Результат — оценочная прикидка, а не отчёт об оценке по 135-ФЗ
            </p>
          </div>
        </div>
        <footer className="mt-auto border-t border-[#1E2D47] px-4 py-4 text-center text-[12px] text-[#56698A]">
          ОцениБизнес · калькулятор стоимости малого бизнеса · 2026
        </footer>
      </main>
    );
  }

  // ---------- Результат ----------

  if (stage === "result" && res) {
    return (
      <main className={`${BG} min-h-screen flex flex-col text-slate-100`}>
        <div className="no-print flex-1 px-4 py-8 sm:py-12">
          <ResultView
            res={res}
            industryLabel={industryLabel}
            scenarioLabel={scenarioLabel}
            purposeLabel={purposeLabel}
            onBack={() => { setStage("wizard"); setStep(steps.length - 1); }}
            onRestart={restart}
          />
        </div>
        <div className="print-only">
          <ReportSheet
            res={res}
            industryLabel={industryLabel}
            scenarioLabel={scenarioLabel}
            purposeLabel={purposeLabel}
          />
        </div>
        <footer className="no-print mt-auto border-t border-[#1E2D47] px-4 py-4 text-center text-[12px] text-[#56698A]">
          ОцениБизнес · калькулятор стоимости малого бизнеса · 2026
        </footer>
      </main>
    );
  }

  // ---------- Пошаговая форма ----------

  return (
    <main className={`${BG} min-h-screen flex flex-col text-slate-100`}>
      <div className="flex-1 px-4 py-8 sm:py-10">
        <div className="w-full max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {(() => {
                const Icon = icons[step] ?? Calculator;
                return <Icon className="h-5 w-5" style={{ color: ACCENT }} />;
              })()}
              <span className="text-[14px] font-semibold">
                {scenarioLabel} · шаг {step + 1} из {steps.length}
              </span>
            </div>
            <span className="text-[13px] text-[#7C93B4]">{steps[step]}</span>
          </div>
          <Progress
            value={((step + 1) / steps.length) * 100}
            className="mt-3 h-1.5 bg-[#0E1830] [&>[data-slot=progress-indicator]]:bg-[#4C8DFF]"
          />

          <div className="mt-8">
            {step === 0 && (
              <>
                <Q title="Что это за бизнес?" hint="От отрасли зависит главный коэффициент оценки">
                  <OptionList
                    value={a.industry}
                    onChange={(v) => set("industry", v)}
                    options={INDUSTRIES.map((i) => ({ v: i.id, label: i.label }))}
                  />
                </Q>
                <Q title="Сколько лет работает бизнес?" hint="Возраст — фактор доверия: молодой бизнес рискованнее">
                  <OptionList
                    value={a.age}
                    onChange={(v) => set("age", v)}
                    options={[
                      { v: "lt1" as const, label: "Меньше 1 года" },
                      { v: "1to2" as const, label: "1–2 года" },
                      { v: "3to5" as const, label: "3–5 лет" },
                      { v: "gt5" as const, label: "Больше 5 лет" },
                    ]}
                  />
                </Q>
                {a.scenario === "mine" && (
                  <Q title="Зачем вам оценка?">
                    <OptionList value={a.purpose} onChange={(v) => set("purpose", v)} options={PURPOSES_MINE} />
                  </Q>
                )}
                {a.scenario === "theirs" && (
                  <div className="rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
                    <p className="text-[13px] leading-relaxed text-[#9FB2CE]">
                      Цель — проверка объявления перед покупкой: сравним цену продавца с расчётным
                      диапазоном и соберём чек-лист проверки.
                    </p>
                  </div>
                )}
              </>
            )}

            {step === 1 && (
              <>
                <Q title="Что вы знаете о деньгах бизнеса?" hint="Посмотрите в выписке по счёту, кассе или отчёте площадки за 12 месяцев">
                  <OptionList
                    value={a.profitKnown}
                    onChange={(v) => set("profitKnown", v)}
                    options={[
                      { v: "profit" as const, label: a.scenario === "theirs" ? "Продавец называет прибыль" : "Знаю прибыль — сколько остаётся после всех расходов" },
                      { v: "revenue" as const, label: "Известна только выручка — сколько пришло от клиентов", hint: "Оценим прибыль через типичную маржинальность отрасли" },
                    ]}
                  />
                </Q>
                {a.profitKnown === "profit" && (
                  <Q title={a.scenario === "theirs" ? "Какую прибыль заявляет продавец? (за год)" : "Прибыль за год (чистыми)"}>
                    <MoneyInput value={a.profit} onChange={(n) => set("profit", n)} placeholder="Например, 1 800 000" required />
                  </Q>
                )}
                {a.profitKnown === "revenue" && (
                  <Q title="Выручка за год (до вычета расходов)">
                    <MoneyInput value={a.revenue} onChange={(n) => set("revenue", n)} placeholder="Например, 8 000 000" required />
                  </Q>
                )}
                {a.scenario === "mine" && (
                  <Q
                    title="Вы платите себе зарплату отдельно?"
                    hint="Если вы «живёте с бизнеса», но зарплату не выделяете — часть прибыли это ваш труд, и она не продаётся покупателю"
                  >
                    <OptionList
                      value={a.salarySeparated}
                      onChange={(v) => set("salarySeparated", v)}
                      options={[
                        { v: false as const, label: "Нет, прибыль и есть мой доход" },
                        { v: true as const, label: "Да, плачу себе зарплату отдельно" },
                      ]}
                    />
                  </Q>
                )}
                <Q title="Насколько ровный доход по месяцам?" hint="Сравните лучший и худший месяц последнего года">
                  <OptionList
                    value={a.evenness}
                    onChange={(v) => set("evenness", v)}
                    options={[
                      { v: "even" as const, label: "Почти одинаковый каждый месяц" },
                      { v: "waves" as const, label: "Есть качели, но без провалов в убыток" },
                      { v: "gaps" as const, label: "Бывают месяцы почти без дохода или в минус" },
                    ]}
                  />
                </Q>
              </>
            )}

            {step === 2 && (
              <>
                <Q title="Что происходит с выручкой за последние 2 года?" hint="Покупатель платит за будущее, а не за прошлое">
                  <OptionList
                    value={a.trend}
                    onChange={(v) => set("trend", v)}
                    options={[
                      { v: "growth" as const, label: "Растёт заметно (более 10% в год)" },
                      { v: "stable" as const, label: "Держится на одном уровне" },
                      { v: "slowDown" as const, label: "Понемногу падает" },
                      { v: "fastDown" as const, label: "Падает сильно — рынок уходит или пришёл конкурент" },
                    ]}
                  />
                </Q>
                <Q title="Есть ли сильная сезонность?" hint="«Сильная» — когда 2–3 месяца дают больше половины годового дохода">
                  <OptionList
                    value={a.seasonality}
                    onChange={(v) => set("seasonality", v)}
                    options={[
                      { v: "none" as const, label: "Нет, работает ровно весь год" },
                      { v: "weak" as const, label: "Есть, но в низкие месяцы всё равно в плюсе" },
                      { v: "strong" as const, label: "Да, сильная: полгода кормит, полгода выживаем" },
                    ]}
                  />
                </Q>
                <Q title="Насколько бизнес зависит от владельца лично?" hint="Если владелец уходит — клиент уходит. Это заметно снижает цену">
                  <OptionList
                    value={a.ownerDep}
                    onChange={(v) => set("ownerDep", v)}
                    options={[
                      { v: "none" as const, label: "Почти не зависит: есть управляющий и команда" },
                      { v: "middle" as const, label: "Средне: ключевые отношения веду я, но процессы налажены" },
                      { v: "full" as const, label: "Полностью: без меня остановится за 1–2 месяца" },
                    ]}
                  />
                </Q>
                <Q title="Есть ли зависимость от одного источника?" hint="Клиент, поставщик, площадка или личный бренд, дающие больше 30–40% оборота">
                  <OptionList
                    value={a.sourceDep}
                    onChange={(v) => set("sourceDep", v)}
                    options={[
                      { v: "none" as const, label: "Нет, источников много" },
                      { v: "compensable" as const, label: "Есть, но потерю компенсирую за пару месяцев" },
                      { v: "critical" as const, label: "Да, при потере бизнес просядет сильно" },
                    ]}
                  />
                </Q>
              </>
            )}

            {step === 3 && (
              <>
                <Q title="Помещение — своё или аренда?" hint="Длинный договор аренды — плюс: место гарантировано">
                  <OptionList
                    value={a.lease}
                    onChange={(v) => set("lease", v)}
                    options={[
                      { v: "own" as const, label: "Собственное помещение (входит в продажу)" },
                      { v: "long" as const, label: "Аренда, договор на 3+ года" },
                      { v: "short" as const, label: "Аренда до года или грозят поднять ставку" },
                    ]}
                  />
                </Q>
                {a.lease === "own" && (
                  <Q title="Рыночная стоимость помещения" hint="Ориентир — цена похожих объектов в вашем районе. Обязательное поле: помещение — главный актив">
                    <MoneyInput value={a.premisesValue} onChange={(n) => set("premisesValue", n)} placeholder="Например, 6 000 000" required />
                  </Q>
                )}
                <Q title="Активы, входящие в продажу (можно пропустить)" hint="Ориентир — цены б/у на объявлениях; товар — по закупочным ценам" required={false}>
                  <div className="grid gap-3">
                    <MoneyInput value={a.equipment} onChange={(n) => set("equipment", n)} placeholder="Оборудование, ₽" />
                    <MoneyInput value={a.inventory} onChange={(n) => set("inventory", n)} placeholder="Товарный запас, ₽" />
                    <MoneyInput value={a.transport} onChange={(n) => set("transport", n)} placeholder="Транспорт, ₽" />
                  </div>
                </Q>
                <Q title="Долги, которые перейдут покупателю" hint="Кредиты, налоговые задолженности, долги поставщикам" required={false}>
                  <MoneyInput value={a.debts} onChange={(n) => set("debts", n)} placeholder="Общая сумма долгов, ₽ (0 — если нет)" />
                </Q>
                <Q title="Есть техника в лизинге или кредите?" hint="Лизинговое имущество не входит в цену — это обязательство" required={false}>
                  <MoneyInput value={a.leasingDebt} onChange={(n) => set("leasingDebt", n)} placeholder="Остаток лизинговых платежей, ₽ (0 — если нет)" />
                </Q>
              </>
            )}

            {step === 4 && a.scenario === "mine" && (
              <>
                <Q title="Сколько стоило бы открыть такой же бизнес с нуля?" hint="Сумма вложений на старт: ремонт, оборудование, лицензии, первые месяцы работы. Помогает оценить премию за готовый бизнес" required={false}>
                  <MoneyInput value={a.startupCost} onChange={(n) => set("startupCost", n)} placeholder="Стоимость открытия с нуля, ₽" />
                </Q>
                <Q title="Сколько постоянных сотрудников?">
                  <OptionList
                    value={a.employees}
                    onChange={(v) => set("employees", v)}
                    options={[
                      { v: "solo" as const, label: "Работаю один / вся семья" },
                      { v: "few" as const, label: "1–3 сотрудника, заменить легко" },
                      { v: "team" as const, label: "4–10 сотрудников, есть замены и инструкции" },
                      { v: "manager" as const, label: "Больше 10 сотрудников, есть управляющий" },
                    ]}
                  />
                </Q>
                <Q title="Что говорят клиенты и репутация?">
                  <OptionList
                    value={a.reputation}
                    onChange={(v) => set("reputation", v)}
                    options={[
                      { v: "good" as const, label: "База постоянных клиентов и хорошие отзывы" },
                      { v: "neutral" as const, label: "Клиенты в основном разовые, репутация нейтральная" },
                      { v: "bad" as const, label: "Есть претензии или негативные отзывы" },
                    ]}
                  />
                </Q>
              </>
            )}

            {step === 4 && a.scenario === "theirs" && (
              <>
                <Q title="Какую цену просит продавец в объявлении?">
                  <MoneyInput value={a.askingPrice} onChange={(n) => set("askingPrice", n)} placeholder="Цена из объявления, ₽" required />
                </Q>
                <Q
                  title="Продавец подтверждает цифры документами?"
                  hint="Выписка по счёту за 12 месяцев или отчёт площадки. Отказ показывать — красный флаг: движок применит дисконт минус 30%"
                >
                  <OptionList
                    value={a.docsConfirmed}
                    onChange={(v) => set("docsConfirmed", v)}
                    options={[
                      { v: true as const, label: "Да, показывает выписку или отчёты площадки" },
                      { v: false as const, label: "Нет, только слова" },
                    ]}
                  />
                </Q>
              </>
            )}
          </div>

          <div className="mt-10 flex gap-3">
            {step > 0 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                className="h-12 flex-1 rounded-xl border-[#24344F] bg-[#111D31] text-slate-100 hover:bg-[#16233B] hover:text-slate-100"
              >
                <ArrowLeft className="h-4 w-4" /> Назад
              </Button>
            )}
            <Button
              onClick={next}
              disabled={!!err}
              className="h-12 flex-1 rounded-xl bg-[#4C8DFF] text-[#0B1424] font-semibold hover:bg-[#6DA2FF] disabled:bg-[#1E2D47] disabled:text-[#56698A]"
            >
              {step === steps.length - 1 ? "Рассчитать" : "Далее"} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          {err && (
            <p className="mt-3 text-[13px] text-[#F87171]">{err}</p>
          )}

          <Separator className="my-6 bg-[#1E2D47]" />

          <button
            type="button"
            onClick={restart}
            className="mx-auto flex items-center gap-1.5 text-[13px] text-[#56698A] underline-offset-4 hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Начать сначала
          </button>
        </div>
      </div>
      <footer className="mt-auto border-t border-[#1E2D47] px-4 py-4 text-center text-[12px] text-[#56698A]">
        ОцениБизнес · калькулятор стоимости малого бизнеса · 2026
      </footer>
    </main>
  );
}
