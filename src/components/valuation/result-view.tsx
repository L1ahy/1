'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Activity, AlertTriangle, ArrowLeft, Award, CheckCircle2, ChevronDown, Copy, Landmark,
  Lightbulb, MessageSquare, Printer, RotateCcw, Scale, ShieldAlert, TrendingUp, Wrench,
} from "lucide-react";
import {
  type AdviceItem, type ValuationResult, DISCLAIMER, fmtMln, fmtRub, fmtRangeMln,
} from "@/lib/valuation";
import { Gauge } from "./controls";

const CARD = "bg-[#111D31] border-[#1E2D47]";

const EFFORT = ["", "низкие", "средние", "высокие"];

function Chip({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "up" | "accent" }) {
  const styles = {
    neutral: "border-[#24344F] bg-[#0E1830] text-[#9FB2CE]",
    up: "border-[#4ADE80]/30 bg-[#4ADE80]/10 text-[#4ADE80]",
    accent: "border-[#4C8DFF]/40 bg-[#4C8DFF]/10 text-[#9CC4FF]",
  }[tone];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${styles}`}>
      {children}
    </span>
  );
}

function Panel({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className={`mt-6 rounded-2xl border ${CARD} p-5`}>
      <h2 className="flex items-center gap-2 text-[16px] font-semibold text-slate-100">
        {icon}
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

// ---------- Скоринг-панель: индекс привлекательности ----------

const GRADE_COLORS: Record<string, string> = {
  A: "#4ADE80",
  B: "#4C8DFF",
  C: "#FACC15",
  D: "#F87171",
};

function ScorePanel({ res }: { res: ValuationResult }) {
  const [open, setOpen] = useState(false);
  if (res.score === null || !res.grade) return null;
  const color = GRADE_COLORS[res.grade];
  const circ = 2 * Math.PI * 34;
  const filled = (res.score / 100) * circ;
  return (
    <Panel title="Индекс привлекательности бизнеса" icon={<Award className="h-4.5 w-4.5" style={{ color }} />}>
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
        <div className="relative h-[84px] w-[84px] shrink-0">
          <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90">
            <circle cx="42" cy="42" r="34" fill="none" stroke="#0E1830" strokeWidth="9" />
            <circle
              cx="42" cy="42" r="34" fill="none" stroke={color} strokeWidth="9"
              strokeLinecap="round" strokeDasharray={`${filled} ${circ}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[24px] font-bold leading-none" style={{ color }}>{res.score}</span>
            <span className="text-[10px] text-[#7C93B4]">из 100</span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[17px] font-bold" style={{ color }}>{res.gradeLabel}</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#9FB2CE]">{res.gradeNote}</p>
        </div>
      </div>
      {res.scoreParts.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="mt-4 flex w-full items-center justify-between rounded-xl border border-[#24344F] bg-[#0E1830] px-4 py-3 text-left"
            aria-expanded={open}
          >
            <span className="text-[13px] font-medium text-[#9FB2CE]">
              Из чего складывается индекс — {res.scoreParts.length} факторов
            </span>
            <ChevronDown className={`h-4 w-4 text-[#7C93B4] transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div className="mt-3 grid gap-1.5">
              {res.scoreParts.map((p, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-[#1E2D47] bg-[#0B1424] px-3.5 py-2">
                  <span className="text-[12.5px] leading-snug text-[#9FB2CE]">{p.label}</span>
                  <span
                    className="ml-3 shrink-0 text-[12.5px] font-semibold"
                    style={{ color: p.delta > 0 ? "#4ADE80" : "#F87171" }}
                  >
                    {p.delta > 0 ? `+${p.delta}` : p.delta}
                  </span>
                </div>
              ))}
              <p className="mt-1 text-[11.5px] text-[#56698A]">Базовая линия — 40 баллов. Классы: A от 82, B от 62, C от 42, D ниже 42</p>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}

// ---------- Чувствительность ----------

function SensitivityPanel({ res }: { res: ValuationResult }) {
  if (res.sensitivity.length === 0) return null;
  return (
    <Panel title="Чувствительность: что если прибыль изменится" icon={<Activity className="h-4.5 w-4.5 text-[#4C8DFF]" />}>
      <div className="overflow-hidden rounded-xl border border-[#24344F]">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="bg-[#0E1830] text-left text-[12px] text-[#7C93B4]">
              <th className="px-4 py-2.5 font-medium">Сценарий</th>
              <th className="px-4 py-2.5 font-medium">Диапазон цены</th>
              <th className="px-4 py-2.5 text-right font-medium">Середина</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-[#1E2D47] bg-[#4C8DFF]/5">
              <td className="px-4 py-2.5 text-[#9CC4FF]">Прибыль как заявлена (база)</td>
              <td className="px-4 py-2.5 font-semibold text-slate-100">{fmtRangeMln(res.lo, res.hi)}</td>
              <td className="px-4 py-2.5 text-right font-semibold text-slate-100">{fmtMln(res.mid)}</td>
            </tr>
            {res.sensitivity.map((s, i) => (
              <tr key={i} className="border-t border-[#1E2D47]">
                <td className="px-4 py-2.5 text-[#9FB2CE]">{s.label}</td>
                <td className="px-4 py-2.5 text-slate-200">{fmtRangeMln(s.lo, s.hi)}</td>
                <td className="px-4 py-2.5 text-right text-slate-200">{fmtMln(s.mid)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-[#56698A]">
        Таблица показывает, как цена реагирует на ошибку в прибыли. Активы и долги при этом не меняются — поэтому у бизнесов с тяжёлыми активами диапазон плавает слабее
      </p>
    </Panel>
  );
}

// ---------- Торговый план ----------

function NegotiationPanel({ res }: { res: ValuationResult }) {
  if (!res.negotiation) return null;
  const n = res.negotiation;
  const items = [
    { label: "Старт торга", value: n.open, hint: "первая названная цифра" },
    { label: "Цель сделки", value: n.target, hint: "куда ведём цену" },
    { label: "Предел", value: n.limit, hint: "выше не идти" },
  ];
  return (
    <Panel title="Торговый план" icon={<Scale className="h-4.5 w-4.5 text-[#FACC15]" />}>
      <div className="grid gap-3 sm:grid-cols-3">
        {items.map((it) => (
          <div key={it.label} className="rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
            <p className="text-[12px] text-[#7C93B4]">{it.label}</p>
            <p className="mt-1 text-[18px] font-bold text-[#4C8DFF]">{it.value}</p>
            <p className="mt-0.5 text-[11px] text-[#56698A]">{it.hint}</p>
          </div>
        ))}
      </div>
      <p className="mt-3.5 text-[13px] leading-relaxed text-[#9FB2CE]">{n.note}</p>
    </Panel>
  );
}

// ---------- Обратная задача ----------

function ReversePanel({ res }: { res: ValuationResult }) {
  if (!res.reverse) return null;
  const r = res.reverse;
  return (
    <>
      <div className="mt-6 rounded-2xl border border-[#FACC15]/35 bg-[#FACC15]/5 p-5">
        <p className="text-[15px] font-semibold text-[#FACC15]">{r.verdictTitle}</p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#FDE68A]">{r.verdictText}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
            <p className="text-[12px] text-[#7C93B4]">Порог прибыли (минимум)</p>
            <p className="mt-1 text-[20px] font-bold text-[#4C8DFF]">{fmtMln(r.needLo)}</p>
            <p className="text-[11.5px] text-[#56698A]">по верхнему множителю отрасли</p>
          </div>
          <div className="rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
            <p className="text-[12px] text-[#7C93B4]">Порог прибыли (строгий)</p>
            <p className="mt-1 text-[20px] font-bold text-[#4C8DFF]">{fmtMln(r.needHi)}</p>
            <p className="text-[11.5px] text-[#56698A]">по нижнему множителю отрасли</p>
          </div>
        </div>
      </div>
      <Panel title="Спросите у продавца — пять вопросов" icon={<MessageSquare className="h-4.5 w-4.5 text-[#4C8DFF]" />}>
        <ol className="grid gap-2.5">
          {r.questions.map((q, i) => (
            <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-200">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#24344F] bg-[#0E1830] text-[11px] text-[#9CC4FF]">
                {i + 1}
              </span>
              {q}
            </li>
          ))}
        </ol>
      </Panel>
    </>
  );
}

// ---------- Советы: разделение на быстрые победы и стратегию ----------

function AdviceList({ items, mid }: { items: AdviceItem[]; mid: number }) {
  return (
    <ol className="grid gap-3">
      {items.map((it, i) => (
        <li key={i} className="rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4C8DFF]/15 text-[12px] font-bold text-[#9CC4FF]">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold leading-snug text-slate-100">{it.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#9FB2CE]">{it.detail}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {it.gainHi > 0 && (
                  <>
                    <Chip tone="up">+{it.gainLo}–{it.gainHi}% к цене</Chip>
                    <Chip tone="up">≈ +{fmtMln(mid * (it.gainLo / 100))} – {fmtMln(mid * (it.gainHi / 100))}</Chip>
                  </>
                )}
                <Chip><Wrench className="mr-1 h-3 w-3" />Усилия: {EFFORT[it.effort]}</Chip>
                <Chip>Срок: {it.time}</Chip>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------- Главный экран результата ----------

export function ResultView({ res, industryLabel, scenarioLabel, purposeLabel, onBack, onRestart }: {
  res: ValuationResult;
  industryLabel: string;
  scenarioLabel: string;
  purposeLabel: string;
  onBack: () => void;
  onRestart: () => void;
}) {
  const [formulasOpen, setFormulasOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const verdictStyles: Record<string, string> = {
    ok: "text-[#4ADE80] border-[#4ADE80]/40 bg-[#4ADE80]/10",
    trade: "text-[#FACC15] border-[#FACC15]/40 bg-[#FACC15]/10",
    risk: "text-[#F87171] border-[#F87171]/40 bg-[#F87171]/10",
    below: "text-[#F87171] border-[#F87171]/40 bg-[#F87171]/10",
  };

  const isReverse = res.mode === "reverse";

  const profitLine = res.profitBasis === "revenue"
    ? `${fmtRub(res.profitLo)} — ${fmtRub(res.profitHi)} в год (оценка по выручке)`
    : res.profitBasis === "declared"
      ? `${fmtRub(res.profitLo)} в год (заявленная, без документов)`
      : `${fmtRub(res.profitLo)} в год (подтверждённая)`;

  function copySummary() {
    const lines: string[] = [];
    if (isReverse) {
      lines.push(
        "ПРОВЕРКА ОБЪЯВЛЕНИЯ ОТ ОБРАТНОГО (ориентировочная)",
        `Сценарий: ${scenarioLabel} · ${industryLabel}`,
        "",
        `Цена в объявлении: ${fmtMln(res.reverse!.price)}`,
        `Порог честности: прибыль ${fmtMln(res.reverse!.needLo)} — ${fmtMln(res.reverse!.needHi)} в год`,
        "",
        res.reverse!.verdictText,
      );
    } else {
      lines.push(
        "ОЦЕНКА СТОИМОСТИ БИЗНЕСА (ориентировочная)",
        `Сценарий: ${scenarioLabel} · ${industryLabel} · ${purposeLabel}`,
        "",
        `Диапазон: ${fmtRangeMln(res.lo, res.hi)}`,
        `Средняя цена: ${fmtMln(res.mid)}`,
        res.score !== null ? `Индекс привлекательности: ${res.score}/100 (${res.gradeLabel})` : "",
        `Прибыль в расчёте: ${profitLine}`,
        `Окупаемость: ${res.paybackYears !== null ? `≈ ${res.paybackYears.toFixed(1).replace(".", ",")} лет` : "—"}`,
        "",
        "Методы:",
        ...res.methods.map((m) => `- ${m.label}: ${m.value}`),
        "",
        res.upFactors.length ? "Повышают цену:\n" + res.upFactors.map((f) => `+ ${f}`).join("\n") : "",
        res.downFactors.length ? "Снижают цену:\n" + res.downFactors.map((f) => `- ${f}`).join("\n") : "",
      );
    }
    lines.push("", DISCLAIMER);
    navigator.clipboard.writeText(lines.filter(Boolean).join("\n")).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const quickWins = res.advice.filter((it) => it.effort === 1);
  const strategy = res.advice.filter((it) => it.effort > 1);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Badge variant="outline" className="rounded-full border-[#24344F] bg-[#111D31] px-3 py-1 text-[12px] text-[#9FB2CE]">
        {scenarioLabel} · {industryLabel}
      </Badge>

      {!isReverse ? (
        <>
          <h1 className="mt-5 text-3xl sm:text-4xl font-bold tracking-tight">
            {res.comparison?.kind === "risk"
              ? "Цена в объявлении сильно завышена"
              : scenarioLabel === "Моё дело" ? "Ваш бизнес стоит" : "По расчёту бизнес стоит"}
            <br />
            <span className="text-[#4C8DFF]">{fmtRangeMln(res.lo, res.hi)}</span>
          </h1>
          <p className="mt-2 text-[14px] text-[#9FB2CE]">
            Средняя цена: <span className="font-semibold text-slate-100">{fmtMln(res.mid)}</span>
            {" · "}Расчёт по прибыли: <span className="font-semibold text-slate-100">{profitLine}</span>
          </p>

          <div className="mt-6">
            <Gauge lo={res.lo} hi={res.hi} asking={res.askingPrice > 0 ? res.askingPrice : undefined} />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {res.paybackYears !== null && (
              <Chip tone="accent">Окупаемость ≈ {res.paybackYears.toFixed(1).replace(".", ",")} лет</Chip>
            )}
            {res.revenueMultiple !== null && (
              <Chip tone="accent">Цена = {res.revenueMultiple.toFixed(1).replace(".", ",")} годовых выручек</Chip>
            )}
            <Chip tone="accent">Ликвидационная планка: {fmtMln(res.liquidation)}</Chip>
            <Chip tone="accent">Проверка DCF: {fmtMln(res.dcf.point)}</Chip>
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-5 text-3xl sm:text-4xl font-bold tracking-tight">
            Проверка от обратного
            <br />
            <span className="text-[#4C8DFF]">цена {fmtMln(res.reverse!.price)}</span>
          </h1>
          <p className="mt-2 text-[14px] text-[#9FB2CE]">
            Цифр прибыли нет — считаем, какая прибыль оправдывает цену из объявления
          </p>
        </>
      )}

      <ScorePanel res={res} />

      {res.reverse && <ReversePanel res={res} />}

      {res.comparison && (
        <div className={`mt-5 rounded-xl border p-4 ${verdictStyles[res.comparison.kind]}`}>
          <p className="text-[15px] font-semibold">{res.comparison.title}</p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed opacity-90">{res.comparison.text}</p>
        </div>
      )}

      <div className={`mt-5 rounded-xl border ${CARD} p-4`}>
        <p className="text-[14px] leading-relaxed text-slate-100">{res.purposeNote}</p>
      </div>

      {res.flags.length > 0 && (
        <div className="mt-5 rounded-xl border border-[#F87171]/30 bg-[#F87171]/5 p-4">
          <p className="flex items-center gap-2 text-[14px] font-semibold text-[#F87171]">
            <AlertTriangle className="h-4 w-4" /> Красные флаги и риски
          </p>
          <ul className="mt-2.5 grid gap-2">
            {res.flags.map((f, i) => (
              <li key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-[#FCA5A5]">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${f.level === "red" ? "bg-[#F87171]" : "bg-[#FACC15]"}`} />
                {f.text}
              </li>
            ))}
          </ul>
        </div>
      )}

      {res.negotiation && <NegotiationPanel res={res} />}

      {res.advice.length > 0 && (
        <Panel title="План действий — что поднимет цену" icon={<Lightbulb className="h-4.5 w-4.5 text-[#FACC15]" />}>
          {res.advice.length > 1 && !isReverse && (
            <div className="mb-4 rounded-xl border border-[#4ADE80]/25 bg-[#4ADE80]/5 p-3.5">
              <p className="text-[13.5px] leading-relaxed text-[#86EFAC]">
                Выполнив этот план, средняя цена может вырасти{" "}
                <span className="font-semibold">
                  с {fmtMln(res.advicePotential.from)} до ~{fmtMln(res.advicePotential.to)}
                </span>
                . Эффекты не складываются линейно — оценка уже с поправкой.
              </p>
            </div>
          )}
          {quickWins.length > 0 && (
            <>
              <h3 className="text-[14px] font-semibold text-[#4ADE80]">Быстрые победы — низкие усилия, эффект за недели</h3>
              <div className="mt-3"><AdviceList items={quickWins} mid={res.mid || res.reverse?.price || 0} /></div>
            </>
          )}
          {strategy.length > 0 && (
            <>
              <h3 className={`text-[14px] font-semibold text-[#9CC4FF] ${quickWins.length > 0 ? "mt-6" : ""}`}>
                Стратегические действия — усилия больше, эффект тоже
              </h3>
              <div className="mt-3"><AdviceList items={strategy} mid={res.mid || res.reverse?.price || 0} /></div>
            </>
          )}
        </Panel>
      )}

      {res.buyerChecklist.length > 0 && (
        <Panel title="Чек-лист проверки перед сделкой" icon={<ShieldAlert className="h-4.5 w-4.5 text-[#FACC15]" />}>
          <ol className="grid gap-2.5">
            {res.buyerChecklist.map((c, i) => (
              <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-200">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#24344F] bg-[#0E1830] text-[11px] text-[#9FB2CE]">
                  {i + 1}
                </span>
                {c}
              </li>
            ))}
          </ol>
        </Panel>
      )}

      {res.bankNote && (
        <Panel title="Что банк признает доходом" icon={<Landmark className="h-4.5 w-4.5 text-[#4C8DFF]" />}>
          {res.bankNote.map((b, i) => (
            <p key={i} className="text-[13.5px] leading-relaxed text-[#9FB2CE]">{b}</p>
          ))}
        </Panel>
      )}

      <SensitivityPanel res={res} />

      <Panel title="Свод методов оценки" icon={<TrendingUp className="h-4.5 w-4.5 text-[#4C8DFF]" />}>
        <div className="grid gap-3">
          {res.methods.map((m, i) => (
            <div key={i} className="rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[14px] font-semibold text-slate-100">{m.label}</p>
                <p className="text-[15px] font-bold text-[#4C8DFF]">{m.value}</p>
              </div>
              <p className="mt-1 font-mono text-[11.5px] leading-relaxed text-[#7C93B4]">{m.formula}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#9FB2CE]">{m.note}</p>
            </div>
          ))}
        </div>
        {!isReverse && res.paybackVerdict && (
          <p className="mt-3.5 rounded-xl border border-[#24344F] bg-[#0E1830] p-3.5 text-[13px] leading-relaxed text-[#9FB2CE]">
            {res.paybackVerdict}
          </p>
        )}
        {res.consensus.length > 0 && (
          <div className="mt-3 rounded-xl border border-[#4C8DFF]/25 bg-[#4C8DFF]/5 p-3.5">
            <p className="text-[12.5px] font-semibold text-[#9CC4FF]">Сходимость методов</p>
            <ul className="mt-1.5 grid gap-1.5">
              {res.consensus.map((c, i) => (
                <li key={i} className="text-[12.5px] leading-relaxed text-[#9FB2CE]">— {c}</li>
              ))}
            </ul>
          </div>
        )}
        <p className="mt-3 text-[12px] leading-relaxed text-[#56698A]">
          Итоговый диапазон держим по мультипликаторному методу — он консервативен и проверен на реальных сделках малого бизнеса. Остальные методы служат перекрёстной проверкой.
        </p>
      </Panel>

      <section className={`mt-6 rounded-2xl border ${CARD} p-5`}>
        <button
          type="button"
          onClick={() => setFormulasOpen(!formulasOpen)}
          className="flex w-full items-center justify-between text-left"
          aria-expanded={formulasOpen}
        >
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-slate-100">
            <TrendingUp className="h-4.5 w-4.5 text-[#4C8DFF]" />
            Как считали — разбор по формулам
          </h2>
          <ChevronDown className={`h-4.5 w-4.5 text-[#7C93B4] transition-transform ${formulasOpen ? "rotate-180" : ""}`} />
        </button>
        {formulasOpen && (
          <div className="mt-4 grid gap-3">
            {res.formulaSteps.map((s, i) => (
              <div key={i} className="rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
                <p className="text-[13.5px] font-semibold text-[#9CC4FF]">{s.title}</p>
                <div className="mt-2 grid gap-1.5">
                  {s.lines.map((l, j) => (
                    <p key={j} className="font-mono text-[12px] leading-relaxed text-[#9FB2CE]">{l}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Panel title="Что двигает цену" icon={<TrendingUp className="h-4.5 w-4.5 text-[#4C8DFF]" />}>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <h3 className="text-[14px] font-semibold text-[#4ADE80]">Повышают цену</h3>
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
            <h3 className="text-[14px] font-semibold text-[#FACC15]">Снижают цену</h3>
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
        {res.liquidityNote && (
          <div className="mt-5 rounded-xl border border-[#FACC15]/25 bg-[#FACC15]/5 p-3.5">
            <p className="text-[13px] leading-relaxed text-[#FDE68A]">{res.liquidityNote}</p>
          </div>
        )}
        {res.startupCompare && (
          <div className="mt-3 rounded-xl border border-[#24344F] bg-[#0E1830] p-3.5">
            <p className="text-[12.5px] font-semibold text-[#9FB2CE]">Сравнение с открытием с нуля</p>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-200">{res.startupCompare.text}</p>
          </div>
        )}
      </Panel>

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

      <Separator className="my-7 bg-[#1E2D47]" />

      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          onClick={() => window.print()}
          className="h-11 rounded-xl bg-[#4C8DFF] text-[#0B1424] font-semibold hover:bg-[#6DA2FF]"
        >
          <Printer className="h-4 w-4" /> Сохранить отчёт (PDF)
        </Button>
        <Button
          variant="outline"
          onClick={copySummary}
          className="h-11 rounded-xl border-[#24344F] bg-[#111D31] text-slate-100 hover:bg-[#16233B] hover:text-slate-100"
        >
          <Copy className="h-4 w-4" /> {copied ? "Скопировано" : "Копировать результат"}
        </Button>
        <Button
          variant="outline"
          onClick={onBack}
          className="h-11 rounded-xl border-[#24344F] bg-[#111D31] text-slate-100 hover:bg-[#16233B] hover:text-slate-100"
        >
          <ArrowLeft className="h-4 w-4" /> Изменить ответы
        </Button>
        <Button
          variant="outline"
          onClick={onRestart}
          className="h-11 rounded-xl border-[#24344F] bg-[#111D31] text-slate-100 hover:bg-[#16233B] hover:text-slate-100"
        >
          <RotateCcw className="h-4 w-4" /> Пройти заново
        </Button>
      </div>

      <p className="mt-6 text-[12px] leading-relaxed text-[#56698A]">{DISCLAIMER}</p>
    </div>
  );
}

// ---------- Печатная версия отчёта (видна только при печати/PDF) ----------

export function ReportSheet({ res, industryLabel, scenarioLabel, purposeLabel }: {
  res: ValuationResult;
  industryLabel: string;
  scenarioLabel: string;
  purposeLabel: string;
}) {
  const date = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  const isReverse = res.mode === "reverse";
  return (
    <div className="print-only mx-auto max-w-3xl p-8 text-black" style={{ color: "#111827" }}>
      <p className="text-[11px] uppercase tracking-widest text-gray-500">Проект «Оцени бизнес» · {date}</p>
      <h1 className="mt-2 text-2xl font-bold">
        {isReverse ? "Проверка объявления от обратного" : "Отчёт об ориентировочной стоимости бизнеса"}
      </h1>
      <p className="mt-1 text-[12px] text-gray-600">
        {scenarioLabel} · {industryLabel}{!isReverse ? ` · цель: ${purposeLabel}` : ""}
      </p>

      {isReverse ? (
        <div className="mt-6 rounded-lg border border-gray-300 p-5">
          <p className="text-[12px] text-gray-600">Цена в объявлении</p>
          <p className="mt-1 text-3xl font-bold">{fmtMln(res.reverse!.price)}</p>
          <p className="mt-1 text-[13px] text-gray-700">
            Порог честности: прибыль {fmtMln(res.reverse!.needLo)} — {fmtMln(res.reverse!.needHi)} в год
          </p>
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-gray-300 p-5">
          <p className="text-[12px] text-gray-600">Диапазон стоимости</p>
          <p className="mt-1 text-3xl font-bold">{fmtRangeMln(res.lo, res.hi)}</p>
          <p className="mt-1 text-[13px] text-gray-700">Средняя цена: {fmtMln(res.mid)}</p>
          {res.score !== null && res.grade && (
            <p className="mt-2 text-[13px] text-gray-700">
              <b>Индекс привлекательности:</b> {res.score}/100 · {res.gradeLabel}
            </p>
          )}
        </div>
      )}

      {!isReverse && (
        <div className="mt-5 grid gap-3 text-[13px] leading-relaxed">
          <p><b>Прибыль в расчёте:</b> {res.profitBasis === "revenue"
            ? `${fmtRub(res.profitLo)} — ${fmtRub(res.profitHi)} в год (оценка по выручке)`
            : res.profitBasis === "declared"
              ? `${fmtRub(res.profitLo)} в год (заявленная, без документов, дисконт −30%)`
              : `${fmtRub(res.profitLo)} в год (подтверждённая)`}</p>
          <p><b>Окупаемость при средней цене:</b> {res.paybackYears !== null ? `≈ ${res.paybackYears.toFixed(1).replace(".", ",")} лет` : "—"}
            {res.paybackVerdict ? `. ${res.paybackVerdict}` : ""}</p>
          <p><b>Ликвидационная планка активов:</b> {fmtMln(res.liquidation)} · <b>Проверка DCF:</b> {fmtMln(res.dcf.point)}</p>
        </div>
      )}

      <h2 className="mt-6 text-[15px] font-bold">Методы оценки</h2>
      <table className="mt-2 w-full border-collapse text-[12px]">
        <tbody>
          {res.methods.map((m, i) => (
            <tr key={i} className="border-b border-gray-200 align-top">
              <td className="w-1/3 py-2 pr-3 font-semibold">{m.label}</td>
              <td className="w-1/6 py-2 pr-3 font-bold whitespace-nowrap">{m.value}</td>
              <td className="py-2 text-gray-700">{m.formula}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {res.consensus.length > 0 && (
        <div className="mt-3">
          <p className="text-[12.5px] font-semibold">Сходимость методов</p>
          <ul className="mt-1 list-disc pl-5 text-[12px] leading-relaxed text-gray-700">
            {res.consensus.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </div>
      )}

      {!isReverse && res.sensitivity.length > 0 && (
        <>
          <h2 className="mt-6 text-[15px] font-bold">Чувствительность к прибыли</h2>
          <table className="mt-2 w-full border-collapse text-[12px]">
            <thead>
              <tr className="border-b border-gray-300 text-left text-gray-600">
                <th className="py-1.5 pr-3 font-medium">Сценарий</th>
                <th className="py-1.5 pr-3 font-medium">Диапазон</th>
                <th className="py-1.5 font-medium">Середина</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200">
                <td className="py-1.5 pr-3">Прибыль как заявлена (база)</td>
                <td className="py-1.5 pr-3 font-semibold">{fmtRangeMln(res.lo, res.hi)}</td>
                <td className="py-1.5 font-semibold">{fmtMln(res.mid)}</td>
              </tr>
              {res.sensitivity.map((s, i) => (
                <tr key={i} className="border-b border-gray-200">
                  <td className="py-1.5 pr-3">{s.label}</td>
                  <td className="py-1.5 pr-3">{fmtRangeMln(s.lo, s.hi)}</td>
                  <td className="py-1.5">{fmtMln(s.mid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {res.negotiation && (
        <>
          <h2 className="mt-6 text-[15px] font-bold">Торговый план</h2>
          <p className="mt-1 text-[12.5px] text-gray-700">
            Старт торга: <b>{res.negotiation.open}</b> · Цель сделки: <b>{res.negotiation.target}</b> · Предел: <b>{res.negotiation.limit}</b>
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-gray-600">{res.negotiation.note}</p>
        </>
      )}

      {res.reverse && (
        <>
          <h2 className="mt-6 text-[15px] font-bold">Что спросить у продавца</h2>
          <ol className="mt-1 list-decimal pl-5 text-[12.5px] leading-relaxed">
            {res.reverse.questions.map((q, i) => <li key={i}>{q}</li>)}
          </ol>
        </>
      )}

      <h2 className="mt-6 text-[15px] font-bold">Корректировки на риски</h2>
      <p className="mt-1 text-[12.5px] text-gray-700">
        {res.adjustments.length
          ? res.adjustments.map((x) => `${x.label}: ×${x.flo.toFixed(2).replace(".", ",")}–${x.fhi.toFixed(2).replace(".", ",")}`).join("; ")
          : "существенных корректировок нет"}
      </p>

      {res.upFactors.length > 0 && (
        <>
          <h2 className="mt-5 text-[15px] font-bold">Что повышает цену</h2>
          <ul className="mt-1 list-disc pl-5 text-[12.5px] leading-relaxed">
            {res.upFactors.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </>
      )}
      {res.downFactors.length > 0 && (
        <>
          <h2 className="mt-5 text-[15px] font-bold">Что снижает цену</h2>
          <ul className="mt-1 list-disc pl-5 text-[12.5px] leading-relaxed">
            {res.downFactors.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </>
      )}

      {res.advice.length > 0 && (
        <>
          <h2 className="mt-6 text-[15px] font-bold">План действий — что поднимет цену</h2>
          <ol className="mt-1 list-decimal pl-5 text-[12.5px] leading-relaxed">
            {res.advice.map((it, i) => (
              <li key={i}><b>{it.title}</b> — {it.detail} <i>(эффект {it.gainHi > 0 ? `+${it.gainLo}–${it.gainHi}%` : "проверка"}, усилия: {EFFORT[it.effort]}, срок: {it.time})</i></li>
            ))}
          </ol>
          {!isReverse && res.advice.length > 1 && (
            <p className="mt-2 text-[12px] text-gray-600">
              Потенциал плана: средняя цена с {fmtMln(res.advicePotential.from)} до ~{fmtMln(res.advicePotential.to)}.
            </p>
          )}
        </>
      )}

      {res.buyerChecklist.length > 0 && (
        <>
          <h2 className="mt-6 text-[15px] font-bold">Чек-лист проверки перед сделкой</h2>
          <ol className="mt-1 list-decimal pl-5 text-[12.5px] leading-relaxed">
            {res.buyerChecklist.map((c, i) => <li key={i}>{c}</li>)}
          </ol>
        </>
      )}

      <p className="mt-8 border-t border-gray-300 pt-3 text-[10.5px] leading-relaxed text-gray-600">{DISCLAIMER}</p>
    </div>
  );
}
