'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft, ArrowRight, Award, Banknote, BookOpen, Building2, Calculator, ClipboardList,
  FileText, LineChart, ListChecks, Percent, Play, RotateCcw, Scale, ShieldAlert, Store, Trash2,
} from "lucide-react";
import {
  type Answers, type Purpose, emptyAnswers, evaluate, DISCLAIMER,
} from "@/lib/valuation";
import { INDUSTRIES } from "@/lib/valuation";
import { Q, OptionList, MoneyInput, ACCENT } from "@/components/valuation/controls";
import { ResultView, ReportSheet } from "@/components/valuation/result-view";
import { MethodologyView } from "@/components/valuation/methodology";

const BG = "bg-[#0B1424]";
const CARD = "bg-[#111D31] border-[#1E2D47]";

const STORAGE_KEY = "ocenibiznes-answers-v2";
const HISTORY_KEY = "ocenibiznes-history-v1";

// Чтение черновика из localStorage без setState в эффекте
function subscribeStorage(cb: () => void): () => void {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}
function readStorage(): string {
  try { return window.localStorage.getItem(STORAGE_KEY) ?? ""; } catch { return ""; }
}

// ---------- История завершённых оценок ----------

interface HistoryEntry {
  id: string;
  ts: number;
  a: Answers;
  lo: number;
  hi: number;
  mid: number;
  score: number | null;
  grade: "A" | "B" | "C" | "D" | null;
  mode: "standard" | "reverse";
}

function writeHistory(list: HistoryEntry[]) {
  try { window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 12))); } catch { /* игнорируем */ }
  window.dispatchEvent(new Event("ocb-history"));
}

function subscribeHistory(cb: () => void): () => void {
  const handler = () => cb();
  window.addEventListener("storage", handler);
  window.addEventListener("ocb-history", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("ocb-history", handler);
  };
}

function readHistoryRaw(): string {
  try { return window.localStorage.getItem(HISTORY_KEY) ?? "[]"; } catch { return "[]"; }
}

function parseHistory(raw: string): HistoryEntry[] {
  try {
    const list = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(list) ? list.slice(0, 12) : [];
  } catch { return []; }
}

function upsertHistory(list: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  const key = JSON.stringify(entry.a);
  const rest = list.filter((e) => JSON.stringify(e.a) !== key);
  return [entry, ...rest].slice(0, 12);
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
  {
    id: "reverse",
    title: "Кофейня за 7 млн без цифр",
    desc: "обратная задача · порог прибыли от цены",
    a: {
      scenario: "theirs", purpose: "buy", industry: "cafe", age: "3to5",
      profitKnown: "reverse", askingPrice: 7000000,
      trend: "growth", seasonality: "none", ownerDep: "middle", sourceDep: "none",
      lease: "long", evenness: "waves", employees: "few", reputation: "neutral",
    },
  },
  {
    id: "solo",
    title: "Сантехник-самозанятый",
    desc: "микробизнес · низкая ликвидность, честный вердикт",
    a: {
      scenario: "mine", purpose: "curious", industry: "other", age: "3to5",
      profitKnown: "profit", profit: 700000, salarySeparated: true, evenness: "waves",
      trend: "stable", seasonality: "strong", ownerDep: "full", sourceDep: "none",
      lease: "short", employees: "solo", reputation: "good",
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

const GRADE_COLORS: Record<string, string> = {
  A: "#4ADE80", B: "#4C8DFF", C: "#FACC15", D: "#F87171",
};

function TopBar({ onHome, onMethodology }: { onHome: () => void; onMethodology: () => void }) {
  return (
    <header className="no-print border-b border-[#1E2D47] px-4 py-3">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between">
        <button
          type="button"
          onClick={onHome}
          className="flex items-center gap-2 text-[15px] font-bold tracking-tight"
          aria-label="На главную"
        >
          <Calculator className="h-5 w-5" style={{ color: ACCENT }} />
          Оцени<span style={{ color: ACCENT }}>Бизнес</span>
        </button>
        <button
          type="button"
          onClick={onMethodology}
          className="flex items-center gap-1.5 rounded-lg border border-[#24344F] bg-[#111D31] px-3 py-1.5 text-[13px] text-[#9FB2CE] transition-colors hover:border-[#3A5480]"
        >
          <BookOpen className="h-3.5 w-3.5" /> Методика
        </button>
      </div>
    </header>
  );
}

const FEATURES = [
  {
    icon: Percent,
    title: "4 метода расчёта",
    desc: "Мультипликаторный — основной, DCF, чистые активы и окупаемость как перекрёстная проверка",
  },
  {
    icon: Award,
    title: "Индекс A–D",
    desc: "Скоринг 0–100 по 13 факторам: сразу видно, ликвидный актив перед вами или риск",
  },
  {
    icon: Scale,
    title: "Торговый план",
    desc: "Старт торга, цель и предел — с опорой на расчёт, а не на интуицию",
  },
  {
    icon: LineChart,
    title: "Чувствительность",
    desc: "Что будет с ценой, если прибыль ±10% или ±20%: трезвый взгляд при торге и кредите",
  },
  {
    icon: ListChecks,
    title: "План действий",
    desc: "Персональные советы с эффектом в деньгах: быстрые победы и стратегия",
  },
  {
    icon: FileText,
    title: "Отчёт в PDF",
    desc: "Готовый документ с формулами, методами и дисклеймером — для партнёра или банка",
  },
];

const HOW_STEPS = [
  { n: "1", title: "Отвечаете на вопросы", desc: "10–12 минут простыми словами: прибыль, риски, помещение, команда" },
  { n: "2", title: "Система считает", desc: "4 метода, защитные пределы и перекрёстные проверки — по формулам из «Методики»" },
  { n: "3", title: "Получаете досье", desc: "Диапазон цены, индекс, красные флаги, торговый план и отчёт в PDF" },
];

export default function Home() {
  const [stage, setStage] = useState<"welcome" | "wizard" | "result" | "methodology">("welcome");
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

  // История: живой подпиской на localStorage, без setState в эффектах
  const historyRaw = useSyncExternalStore(subscribeHistory, readHistoryRaw, () => "[]");
  const history = useMemo<HistoryEntry[]>(() => parseHistory(historyRaw), [historyRaw]);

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

  function finish() {
    const r = evaluate(a);
    const entry: HistoryEntry = {
      id: Date.now().toString(36),
      ts: Date.now(),
      a,
      lo: r.lo,
      hi: r.hi,
      mid: r.mid,
      score: r.score,
      grade: r.grade,
      mode: r.mode,
    };
    writeHistory(upsertHistory(parseHistory(readHistoryRaw()), entry));
    setStage("result");
  }

  function restart() {
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* игнорируем */ }
    setA(emptyAnswers);
    setStep(0);
    setStage("welcome");
  }

  function removeHistory(id: string) {
    writeHistory(history.filter((e) => e.id !== id));
  }

  function openHistory(e: HistoryEntry) {
    setA(e.a);
    setStage("result");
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
        if (a.profitKnown !== "reverse" && a.docsConfirmed === null) return "Ответьте, подтверждает ли продавец цифры документами";
      }
    }
    return null;
  }

  const err = canNext();

  function next() {
    if (err) return;
    if (step < steps.length - 1) setStep(step + 1);
    else finish();
  }

  const icons = [Store, Banknote, ShieldAlert, Building2, ClipboardList];
  const industryLabel = INDUSTRIES.find((i) => i.id === a.industry)?.label ?? "—";
  const scenarioLabel = a.scenario === "mine" ? "Моё дело" : "Чужое по объявлению";
  const purposeLabel = a.purpose ? PURPOSE_LABELS[a.purpose] : "—";

  // ---------- Приветствие ----------

  if (stage === "welcome") {
    return (
      <main className={`${BG} min-h-screen flex flex-col text-slate-100`}>
        <TopBar onHome={() => setStage("welcome")} onMethodology={() => setStage("methodology")} />
        <div className="flex-1 px-4 py-10">
          <div className="mx-auto w-full max-w-3xl">
            <div className="text-center">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#24344F] bg-[#111D31] px-4 py-1.5 text-[13px] text-[#9FB2CE]">
                <Calculator className="h-4 w-4" style={{ color: ACCENT }} />
                Система оценки · 4 метода · индекс A–D · план действий
              </div>
              <h1 className="mt-6 text-4xl sm:text-5xl font-bold tracking-tight">
                Сколько стоит <span style={{ color: ACCENT }}>ваш бизнес</span>?
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-[16px] text-[#9FB2CE] leading-relaxed">
                Не просто калькулятор, а полноценная система: диапазон цены по формулам, индекс
                привлекательности, красные флаги, торговый план и персональные советы. Без экономических терминов.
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
                  Проверить объявление о продаже: не завышена ли цена, какие риски и как торговаться. Даже если продавец не показывает цифры
                </p>
              </button>
            </div>

            <div className="mt-10 rounded-2xl border border-[#1E2D47] bg-[#0E1830]/60 p-5">
              <h3 className="text-[14px] font-semibold text-[#9FB2CE]">Как это работает</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {HOW_STEPS.map((s) => (
                  <div key={s.n} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4C8DFF]/15 text-[13px] font-bold text-[#9CC4FF]">
                      {s.n}
                    </span>
                    <div>
                      <p className="text-[13.5px] font-semibold text-slate-100">{s.title}</p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-[#7C93B4]">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="rounded-2xl border border-[#1E2D47] bg-[#111D31] p-4">
                  <f.icon className="h-5 w-5" style={{ color: ACCENT }} />
                  <p className="mt-2.5 text-[14px] font-semibold text-slate-100">{f.title}</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#7C93B4]">{f.desc}</p>
                </div>
              ))}
            </div>

            {history.length > 0 && (
              <div className="mt-10">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-[15px] font-semibold text-slate-100">
                    <Play className="h-4 w-4" style={{ color: ACCENT }} /> Мои оценки
                  </h3>
                  <span className="text-[12px] text-[#56698A]">{history.length} из 12 · хранятся в этом браузере</span>
                </div>
                <div className="mt-4 grid gap-2">
                  {history.map((e) => {
                    const ind = INDUSTRIES.find((i) => i.id === e.a.industry)?.label ?? "—";
                    const date = new Date(e.ts).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
                    const range = e.mode === "reverse"
                      ? `цена ${new Intl.NumberFormat("ru-RU").format(e.a.askingPrice)} ₽ · от обратного`
                      : `${new Intl.NumberFormat("ru-RU").format(e.lo)} — ${new Intl.NumberFormat("ru-RU").format(e.hi)} ₽`;
                    return (
                      <div key={e.id} className="flex items-center gap-3 rounded-xl border border-[#24344F] bg-[#111D31] px-4 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-semibold text-slate-100">{ind}</p>
                          <p className="mt-0.5 truncate text-[12px] text-[#7C93B4]">
                            {e.a.scenario === "mine" ? "моё дело" : "чужое по объявлению"} · {date} · {range}
                          </p>
                        </div>
                        {e.grade && (
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[12px] font-bold"
                            style={{ borderColor: `${GRADE_COLORS[e.grade]}55`, color: GRADE_COLORS[e.grade], background: `${GRADE_COLORS[e.grade]}14` }}
                          >
                            {e.grade}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => openHistory(e)}
                          className="shrink-0 rounded-lg border border-[#4C8DFF]/40 bg-[#4C8DFF]/10 px-3 py-1.5 text-[12.5px] font-medium text-[#9CC4FF]"
                        >
                          Открыть
                        </button>
                        <button
                          type="button"
                          onClick={() => removeHistory(e.id)}
                          className="shrink-0 rounded-lg border border-[#24344F] px-2.5 py-1.5 text-[#56698A] transition-colors hover:border-[#F87171]/40 hover:text-[#F87171]"
                          aria-label="Удалить из истории"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {saved && stage === "welcome" && (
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

            <div className="mt-10">
              <p className="text-center text-[13px] font-semibold text-[#9FB2CE]">
                Или проверьте расчёт на готовых примерах
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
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

            <p className="mt-10 text-center text-[12.5px] text-[#56698A]">
              Результат — оценочная прикидка, а не отчёт об оценке по 135-ФЗ
            </p>
          </div>
        </div>
        <footer className="mt-auto border-t border-[#1E2D47] px-4 py-4 text-center text-[12px] text-[#56698A]">
          ОцениБизнес · система оценки стоимости малого бизнеса · 2026
        </footer>
      </main>
    );
  }

  // ---------- Методика ----------

  if (stage === "methodology") {
    return (
      <main className={`${BG} min-h-screen flex flex-col text-slate-100`}>
        <TopBar onHome={() => setStage("welcome")} onMethodology={() => setStage("methodology")} />
        <div className="no-print flex-1 px-4 py-8">
          <MethodologyView onBack={() => setStage("welcome")} />
        </div>
        <footer className="mt-auto border-t border-[#1E2D47] px-4 py-4 text-center text-[12px] text-[#56698A]">
          ОцениБизнес · система оценки стоимости малого бизнеса · 2026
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
          ОцениБизнес · система оценки стоимости малого бизнеса · 2026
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
                      диапазоном, соберём чек-лист проверки и торговый план.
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
                      ...(a.scenario === "theirs" ? [{
                        v: "reverse" as const,
                        label: "Цифр нет — проверить цену от обратного",
                        hint: "Посчитаем, какую прибыль должен показывать бизнес, чтобы цена была честной",
                      }] : []),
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
                {a.profitKnown === "reverse" && (
                  <div className="rounded-xl border border-[#4C8DFF]/30 bg-[#4C8DFF]/5 p-4">
                    <p className="text-[13px] leading-relaxed text-[#9CC4FF]">
                      Обратная задача: впишете цену из объявления на последнем шаге, а система посчитает
                      порог прибыли — минимальный доход, при котором объявление честное. Порог сверьте
                      с выпиской продавца, когда получите её.
                    </p>
                  </div>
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
                <Q title={a.profitKnown === "reverse" ? "Какую цену просит продавец? (это основа обратного расчёта)" : "Какую цену просит продавец в объявлении?"}>
                  <MoneyInput value={a.askingPrice} onChange={(n) => set("askingPrice", n)} placeholder="Цена из объявления, ₽" required />
                </Q>
                {a.profitKnown !== "reverse" && (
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
                )}
                {a.profitKnown === "reverse" && (
                  <div className="rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
                    <p className="text-[13px] leading-relaxed text-[#9FB2CE]">
                      Так как цифр нет, система посчитает порог прибыли от обратного: какую минимальную
                      прибыль должен показывать бизнес, чтобы цена в объявлении была честной. Вопрос о
                      подтверждении документов не нужен — его вы зададите продавцу сами.
                    </p>
                  </div>
                )}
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
        ОцениБизнес · система оценки стоимости малого бизнеса · 2026
      </footer>
    </main>
  );
}
