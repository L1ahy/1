'use client';

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft, ArrowRight, Banknote, Building2, Calculator, CheckCircle2,
  ClipboardList, Landmark, RotateCcw, Scale, ShieldAlert, Store, TrendingUp, Wallet,
} from "lucide-react";
import {
  type Answers, type ValuationResult, emptyAnswers, evaluate, fmtRub, DISCLAIMER,
} from "@/lib/valuation";

const BG = "bg-[#0B1424]";
const CARD = "bg-[#111D31] border-[#1E2D47]";
const ACCENT = "#4C8DFF";

function Q({ title, hint, children, required = true }: {
  title: string; hint?: string; children: React.ReactNode; required?: boolean;
}) {
  return (
    <div className="mb-7">
      <p className="text-[15px] font-semibold text-slate-100 leading-snug">
        {title}
        {required && <span className="ml-1.5 text-xs font-normal text-[#7C93B4]">обязательно</span>}
      </p>
      {hint && <p className="mt-1 text-[13px] text-[#7C93B4] leading-relaxed">{hint}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

function OptionList<T extends string>({ value, options, onChange }: {
  value: T | null;
  options: Array<{ v: T; label: string; hint?: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid gap-2">
      {options.map((o) => {
        const active = value === o.v;
        return (
          <button
            key={o.v}
            type="button"
            onClick={() => onChange(o.v)}
            className={`w-full min-h-[44px] text-left rounded-xl border px-4 py-3 transition-colors ${
              active
                ? "border-[#4C8DFF] bg-[#4C8DFF]/10"
                : "border-[#24344F] bg-[#0E1830] hover:border-[#3A5480]"
            }`}
            aria-pressed={active}
          >
            <span className="flex items-center gap-2.5">
              <span
                className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                  active ? "border-[#4C8DFF] bg-[#4C8DFF]" : "border-[#46618C]"
                }`}
              />
              <span className="text-[14px] leading-snug text-slate-100">{o.label}</span>
            </span>
            {o.hint && <span className="mt-1.5 block pl-[26px] text-[12.5px] text-[#7C93B4] leading-relaxed">{o.hint}</span>}
          </button>
        );
      })}
    </div>
  );
}

function parseNum(s: string): number {
  const n = Number(s.replace(/[\s\u00A0]/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function MoneyInput({ value, onChange, placeholder }: {
  value: number; onChange: (n: number) => void; placeholder: string;
}) {
  const [text, setText] = useState(value > 0 ? String(value) : "");
  return (
    <div className="relative">
      <Input
        inputMode="numeric"
        value={text}
        placeholder={placeholder}
        onChange={(e) => {
          const t = e.target.value.replace(/[^\d\s.,]/g, "");
          setText(t);
          onChange(parseNum(t));
        }}
        className={`h-12 rounded-xl border-[#24344F] bg-[#0E1830] pr-10 text-[15px] text-slate-100 placeholder:text-[#56698A] focus-visible:ring-[#4C8DFF]`}
      />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-[#7C93B4]">\u20BD</span>
    </div>
  );
}

function Gauge({ lo, hi }: { lo: number; hi: number }) {
  const max = hi * 1.25;
  const left = (lo / max) * 100;
  const width = ((hi - lo) / max) * 100;
  return (
    <div>
      <div className="relative h-3.5 rounded-full bg-[#0E1830] border border-[#1E2D47]">
        <div
          className="absolute top-0 h-full rounded-full bg-[#4C8DFF]"
          style={{ left: `${left}%`, width: `${Math.max(width, 4)}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[12px] text-[#7C93B4]">
        <span>0</span>
        <span>{fmtRub(Math.round(max / 2))}</span>
        <span>{fmtRub(Math.round(max))}</span>
      </div>
    </div>
  );
}

const PURPOSES_MINE = [
  { v: "sell" as const, label: "Хочу продать бизнес и понять справедливую цену" },
  { v: "bank" as const, label: "Нужна для банка, кредита или инвестора" },
  { v: "inherit" as const, label: "Наследство, развод или раздел имущества" },
  { v: "curious" as const, label: "Просто хочу понять, сколько стоит моё дело" },
];

const STEP_LABELS = ["О бизнесе", "Деньги", "Риски", "Активы"];

export default function Home() {
  const [stage, setStage] = useState<"welcome" | "wizard" | "result">("welcome");
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>(emptyAnswers);
  const [res, setRes] = useState<ValuationResult | null>(null);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((p) => ({ ...p, [k]: v }));

  const steps = useMemo(
    () => (a.scenario === "theirs" ? [...STEP_LABELS, "Объявление"] : STEP_LABELS),
    [a.scenario],
  );

  const purposeOptions = a.scenario === "theirs"
    ? [{ v: "buy" as const, label: "Хочу купить бизнес и проверить цену продавца" }]
    : PURPOSES_MINE;

  function start(scenario: "mine" | "theirs") {
    setA({ ...emptyAnswers, scenario });
    setStep(0);
    setStage("wizard");
  }

  function canNext(): string | null {
    if (step === 0) {
      if (!a.industry || !a.age || !a.purpose) return "Заполните все вопросы этого шага";
    }
    if (step === 1) {
      if (a.profitKnown === "profit" && a.profit <= 0) return "Укажите прибыль за год";
      if (a.profitKnown === "revenue" && a.revenue <= 0) return "Укажите выручку за год";
      if (!a.profitKnown || a.salarySeparated === null || !a.evenness) return "Заполните все вопросы этого шага";
    }
    if (step === 2) {
      if (!a.trend || !a.seasonality || !a.ownerDep || !a.sourceDep) return "Заполните все вопросы этого шага";
    }
    if (step === 3) {
      if (!a.lease || !a.employees || !a.reputation) return "Заполните все вопросы этого шага";
    }
    if (step === 4) {
      if (a.askingPrice <= 0) return "Укажите цену из объявления";
      if (a.docsConfirmed === null) return "Ответьте, подтверждает ли продавец цифры документами";
    }
    return null;
  }

  function next() {
    if (step < steps.length - 1) setStep(step + 1);
    else {
      setRes(evaluate(a));
      setStage("result");
    }
  }

  const err = canNext();

  // ---------- Экран приветствия ----------

  if (stage === "welcome") {
    return (
      <main className={`${BG} min-h-screen flex flex-col text-slate-100`}>
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-2xl">
            <div className="text-center">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#24344F] bg-[#111D31] px-4 py-1.5 text-[13px] text-[#9FB2CE]">
                <Calculator className="h-4 w-4" style={{ color: ACCENT }} />
                Простая оценка за 10–15 минут
              </div>
              <h1 className="mt-6 text-4xl sm:text-5xl font-bold tracking-tight">
                Сколько стоит <span style={{ color: ACCENT }}>ваш бизнес</span>?
              </h1>
              <p className="mt-4 text-[16px] text-[#9FB2CE] leading-relaxed">
                Ответьте на простые вопросы — получите понятный диапазон цены, список факторов,
                которые её двигают, и совет, что делать дальше. Без экономических терминов.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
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
                  Смотреть объявление о продаже и проверить, не завышена ли цена, до того как торговаться
                </p>
              </button>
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

  // ---------- Экран результата ----------

  if (stage === "result" && res) {
    const verdictStyles: Record<string, string> = {
      ok: "text-[#4ADE80] border-[#4ADE80]/40 bg-[#4ADE80]/10",
      trade: "text-[#FACC15] border-[#FACC15]/40 bg-[#FACC15]/10",
      risk: "text-[#F87171] border-[#F87171]/40 bg-[#F87171]/10",
      below: "text-[#F87171] border-[#F87171]/40 bg-[#F87171]/10",
    };
    return (
      <main className={`${BG} min-h-screen flex flex-col text-slate-100`}>
        <div className="flex-1 px-4 py-8 sm:py-12">
          <div className="w-full max-w-2xl mx-auto">
            <Badge variant="outline" className="rounded-full border-[#24344F] bg-[#111D31] px-3 py-1 text-[12px] text-[#9FB2CE]">
              Оценочная прикидка · не является отчётом об оценке
            </Badge>

            <h1 className="mt-5 text-3xl sm:text-4xl font-bold tracking-tight">
              Ваш бизнес стоит
              <br />
              <span style={{ color: ACCENT }}>
                {fmtRub(res.lo)} — {fmtRub(res.hi)}
              </span>
            </h1>

            <div className="mt-6">
              <Gauge lo={res.lo} hi={res.hi} />
            </div>

            <div className="mt-4 rounded-xl border border-[#24344F] bg-[#111D31] p-4">
              <p className="text-[13px] text-[#9FB2CE] leading-relaxed">
                Расчёт по прибыли:
                {" "}
                <span className="font-semibold text-slate-100">
                  {res.profitBasis === "revenue"
                    ? `${fmtRub(res.profitLo)} — ${fmtRub(res.profitHi)} в год (оценка по выручке)`
                    : fmtRub(res.profitLo) + " в год"}
                </span>
                {" "}× множитель отрасли + активы − долги
              </p>
            </div>

            {res.comparison && (
              <div className={`mt-5 rounded-xl border p-4 ${verdictStyles[res.comparison.kind]}`}>
                <p className="text-[15px] font-semibold">{res.comparison.title}</p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed opacity-90">{res.comparison.text}</p>
              </div>
            )}

            <div className="mt-6 rounded-xl border border-[#24344F] bg-[#111D31] p-5">
              <p className="text-[14.5px] leading-relaxed text-slate-100">{res.purposeNote}</p>
            </div>

            <Separator className="my-7 bg-[#1E2D47]" />

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <h2 className="flex items-center gap-2 text-[15px] font-semibold text-[#4ADE80]">
                  <TrendingUp className="h-4.5 w-4.5" /> Что повышает цену
                </h2>
                <ul className="mt-3 grid gap-2.5">
                  {res.upFactors.length === 0 && (
                    <li className="text-[13px] text-[#56698A]">Сильных плюсов не отмечено</li>
                  )}
                  {res.upFactors.map((f, i) => (
                    <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-200">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="flex items-center gap-2 text-[15px] font-semibold text-[#FACC15]">
                  <ShieldAlert className="h-4.5 w-4.5" /> Что снижает цену
                </h2>
                <ul className="mt-3 grid gap-2.5">
                  {res.downFactors.length === 0 && (
                    <li className="text-[13px] text-[#56698A]">Серьёзных минусов не отмечено</li>
                  )}
                  {res.downFactors.map((f, i) => (
                    <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-200">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#FACC15]" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {res.assumptions.length > 0 && (
              <div className="mt-6 rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
                <p className="text-[12.5px] font-semibold text-[#9FB2CE]">Допущения расчёта</p>
                <ul className="mt-2 grid gap-1.5">
                  {res.assumptions.map((s, i) => (
                    <li key={i} className="text-[12.5px] leading-relaxed text-[#7C93B4]">— {s}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                variant="outline"
                onClick={() => { setStage("wizard"); setStep(steps.length - 1); }}
                className="h-11 flex-1 rounded-xl border-[#24344F] bg-[#111D31] text-slate-100 hover:bg-[#16233B] hover:text-slate-100"
              >
                <ArrowLeft className="h-4 w-4" /> Изменить ответы
              </Button>
              <Button
                onClick={() => { setA(emptyAnswers); setStep(0); setRes(null); setStage("welcome"); }}
                className="h-11 flex-1 rounded-xl bg-[#4C8DFF] text-[#0B1424] font-semibold hover:bg-[#6DA2FF]"
              >
                <RotateCcw className="h-4 w-4" /> Пройти заново
              </Button>
            </div>

            <p className="mt-6 text-[12px] leading-relaxed text-[#56698A]">{DISCLAIMER}</p>
          </div>
        </div>
        <footer className="mt-auto border-t border-[#1E2D47] px-4 py-4 text-center text-[12px] text-[#56698A]">
          ОцениБизнес · калькулятор стоимости малого бизнеса · 2026
        </footer>
      </main>
    );
  }

  // ---------- Пошаговая форма ----------

  const icons = [Store, Banknote, ShieldAlert, Building2, ClipboardList];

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
                {a.scenario === "mine" ? "Моё дело" : "Чужое по объявлению"} · шаг {step + 1} из {steps.length}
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
                    options={[
                      { v: "cafe" as const, label: "Кафе, кофейня, ресторан" },
                      { v: "retail" as const, label: "Розничный магазин" },
                      { v: "auto" as const, label: "Автосервис, шиномонтаж, автомойка" },
                      { v: "beauty" as const, label: "Салон красоты, барбершоп" },
                      { v: "fitness" as const, label: "Фитнес-зал, студия йоги" },
                      { v: "build" as const, label: "Строительство, ремонт, отделка" },
                      { v: "marketplace" as const, label: "Интернет-магазин, маркетплейсы" },
                      { v: "school" as const, label: "Онлайн-школа, курсы" },
                      { v: "delivery" as const, label: "Доставка, логистика, грузоперевозки" },
                      { v: "other" as const, label: "Другое" },
                    ]}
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
                <Q title="Зачем вам оценка?">
                  <OptionList value={a.purpose} onChange={(v) => set("purpose", v)} options={purposeOptions} />
                </Q>
              </>
            )}

            {step === 1 && (
              <>
                <Q title="Что вы знаете о деньгах бизнеса?" hint="Посмотрите в выписке по счёту или кассе за 12 месяцев">
                  <OptionList
                    value={a.profitKnown}
                    onChange={(v) => set("profitKnown", v)}
                    options={[
                      { v: "profit" as const, label: "Знаю прибыль — сколько остаётся после всех расходов" },
                      { v: "revenue" as const, label: "Знаю только выручку — сколько пришло от клиентов", hint: "Оценим прибыль через типичную маржинальность отрасли" },
                    ]}
                  />
                </Q>
                {a.profitKnown === "profit" && (
                  <Q title="Прибыль за год (чистыми)">
                    <MoneyInput value={a.profit} onChange={(n) => set("profit", n)} placeholder="Например, 1 800 000" />
                  </Q>
                )}
                {a.profitKnown === "revenue" && (
                  <Q title="Выручка за год (до вычета расходов)">
                    <MoneyInput value={a.revenue} onChange={(n) => set("revenue", n)} placeholder="Например, 8 000 000" />
                  </Q>
                )}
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
                  <Q title="Рыночная стоимость помещения" hint="Ориентир — цена похожих объектов в вашем районе">
                    <MoneyInput value={a.premisesValue} onChange={(n) => set("premisesValue", n)} placeholder="Например, 6 000 000" />
                  </Q>
                )}
                <Q title="Активы, входящие в продажу (можно пропустить)" hint="Ориентир — цены б/у на объявлениях; по закупочным ценам для товара" required={false}>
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
                  <MoneyInput value={a.askingPrice} onChange={(n) => set("askingPrice", n)} placeholder="Цена из объявления, ₽" />
                </Q>
                <Q title="Какую прибыль заявляет продавец?" hint="Укажите в следующем вопросе прибыль, если вы её знаете">
                  <MoneyInput
                    value={a.profit}
                    onChange={(n) => { set("profit", n); set("profitKnown", "profit"); }}
                    placeholder="Заявленная прибыль за год, ₽"
                  />
                </Q>
                <Q
                  title="Продавец подтверждает цифры документами?"
                  hint="Выписка по счёту за 12 месяцев. Отказ показывать — красный флаг: движок применит дисконт минус 30%"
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
              onClick={() => { if (!err) next(); }}
              disabled={!!err}
              className="h-12 flex-1 rounded-xl bg-[#4C8DFF] text-[#0B1424] font-semibold hover:bg-[#6DA2FF] disabled:bg-[#1E2D47] disabled:text-[#56698A]"
            >
              {step === steps.length - 1 ? "Рассчитать" : "Далее"} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          {err && step === steps.length - 1 && (
            <p className="mt-3 text-[13px] text-[#F87171]">{err}</p>
          )}

          <button
            type="button"
            onClick={() => setStage("welcome")}
            className="mx-auto mt-6 block text-[13px] text-[#56698A] underline-offset-4 hover:underline"
          >
            Начать сначала
          </button>
        </div>
      </div>
      <footer className="mt-auto border-t border-[#1E2D47] px-4 py-4 text-center text-[12px] text-[#56698A]">
        ОцениБизнес · калькулятор стоимости малого бизнеса · 2026
      </footer>
    </main>
  );
}
