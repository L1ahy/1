// Эталонные результаты движка TS (source of truth) → JSON на stdout
import { emptyAnswers, evaluate } from "../src/lib/valuation";
import cases from "./cases.json";

type Row = {
  id: string; mode: string; lo: number; hi: number; mid: number;
  score: number | null; grade: string | null; needLo: number | null; needHi: number | null;
  dcfPoint: number; liquidation: number; paybackYears: number | null; profitLo: number; profitHi: number;
};

const rows: Row[] = cases.map((c: any) => {
  const r = evaluate({ ...emptyAnswers, ...c.a } as any);
  return {
    id: c.id, mode: r.mode, lo: r.lo, hi: r.hi, mid: r.mid,
    score: r.score, grade: r.grade,
    needLo: r.reverse ? r.reverse.needLo : null,
    needHi: r.reverse ? r.reverse.needHi : null,
    dcfPoint: r.dcf.point, liquidation: r.liquidation,
    paybackYears: r.paybackYears, profitLo: r.profitLo, profitHi: r.profitHi,
  };
});
console.log(JSON.stringify(rows, null, 1));
