'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertTriangle, ArrowLeft, CheckCircle2, ChevronDown, Copy, Landmark,
  Lightbulb, Printer, RotateCcw, ShieldAlert, TrendingUp, Wrench,
} from "lucide-react";
import {
  type ValuationResult, DISCLAIMER, fmtMln, fmtRub, fmtRangeMln,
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

  const profitLine = res.profitBasis === "revenue"
    ? `${fmtRub(res.profitLo)} — ${fmtRub(res.profitHi)} в год (оценка по выручке)`
    : res.profitBasis === "declared"
      ? `${fmtRub(res.profitLo)} в год (заявленная, без документов)`
      : `${fmtRub(res.profitLo)} в год (подтверждённая)`;

  function copySummary() {
    const lines = [
      "ОЦЕНКА СТОИМОСТИ БИЗНЕСА (ориентировочная)",
      `Сценарий: ${scenarioLabel} · ${industryLabel} · ${purposeLabel}`,
      "",
      `Диапазон: ${fmtRangeMln(res.lo, res.hi)}`,
      `Средняя цена: ${fmtMln(res.mid)}`,
      `Прибыль в расчёте: ${profitLine}`,
      `Окупаемость: ${res.paybackYears !== null ? `≈ ${res.paybackYears.toFixed(1).replace(".", ",")} лет` : "—"}`,
      "",
      "Методы:",
      ...res.methods.map((m) => `- ${m.label}: ${m.value}`),
      "",
      res.upFactors.length ? "Повышают цену:\n" + res.upFactors.map((f) => `+ ${f}`).join("\n") : "",
      res.downFactors.length ? "Снижают цену:\n" + res.downFactors.map((f) => `- ${f}`).join("\n") : "",
      "",
      DISCLAIMER,
    ].filter(Boolean);
    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Badge variant="outline" className="rounded-full border-[#24344F] bg-[#111D31] px-3 py-1 text-[12px] text-[#9FB2CE]">
        {scenarioLabel} · {industryLabel}
      </Badge>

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

      {res.advice.length > 0 && (
        <Panel title="План действий — что поднимет цену" icon={<Lightbulb className="h-4.5 w-4.5 text-[#FACC15]" />}>
          {res.advice.length > 1 && (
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
          <ol className="grid gap-3">
            {res.advice.map((it, i) => (
              <li key={i} className="rounded-xl border border-[#24344F] bg-[#0E1830] p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4C8DFF]/15 text-[12px] font-bold text-[#9CC4FF]">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold leading-snug text-slate-100">{it.title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#9FB2CE]">{it.detail}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <Chip tone="up">+{it.gainLo}–{it.gainHi}% к цене</Chip>
                      <Chip tone="up">≈ +{fmtMln(res.mid * (it.gainLo / 100))} – {fmtMln(res.mid * (it.gainHi / 100))}</Chip>
                      <Chip><Wrench className="mr-1 h-3 w-3" />Усилия: {EFFORT[it.effort]}</Chip>
                      <Chip>Срок: {it.time}</Chip>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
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
  return (
    <div className="print-only mx-auto max-w-3xl p-8 text-black" style={{ color: "#111827" }}>
      <p className="text-[11px] uppercase tracking-widest text-gray-500">Проект «Оцени бизнес» · {date}</p>
      <h1 className="mt-2 text-2xl font-bold">Отчёт об ориентировочной стоимости бизнеса</h1>
      <p className="mt-1 text-[12px] text-gray-600">
        {scenarioLabel} · {industryLabel} · цель: {purposeLabel}
      </p>

      <div className="mt-6 rounded-lg border border-gray-300 p-5">
        <p className="text-[12px] text-gray-600">Диапазон стоимости</p>
        <p className="mt-1 text-3xl font-bold">{fmtRangeMln(res.lo, res.hi)}</p>
        <p className="mt-1 text-[13px] text-gray-700">Средняя цена: {fmtMln(res.mid)}</p>
      </div>

      <div className="mt-5 grid gap-3 text-[13px] leading-relaxed">
        <p><b>Прибыль в расчёте:</b> {res.profitBasis === "revenue"
          ? `${fmtRub(res.profitLo)} — ${fmtRub(res.profitHi)} в год (оценка по выручке)`
          : res.profitBasis === "declared"
            ? `${fmtRub(res.profitLo)} в год (заявленная, без документов, дисконт −30%)`
            : `${fmtRub(res.profitLo)} в год (подтверждённая)`}</p>
        <p><b>Окупаемость при средней цене:</b> {res.paybackYears !== null ? `≈ ${res.paybackYears.toFixed(1).replace(".", ",")} лет` : "—"}</p>
        <p><b>Ликвидационная планка активов:</b> {fmtMln(res.liquidation)} · <b>Проверка DCF:</b> {fmtMln(res.dcf.point)}</p>
      </div>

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
              <li key={i}><b>{it.title}</b> — {it.detail} <i>(эффект +{it.gainLo}–{it.gainHi}%, усилия: {EFFORT[it.effort]}, срок: {it.time})</i></li>
            ))}
          </ol>
          <p className="mt-2 text-[12px] text-gray-600">
            Потенциал плана: средняя цена с {fmtMln(res.advicePotential.from)} до ~{fmtMln(res.advicePotential.to)}.
          </p>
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
