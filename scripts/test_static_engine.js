// Тест паритета: статический бандл engine.iife.js должен давать тот же результат, что TS-движок
const fs = require("fs");
const path = require("path");

// Загружаем IIFE-бандл (он проставляет globalThis.ENGINE)
require(path.join(__dirname, "engine.iife.js"));
const E = globalThis.ENGINE;
if (!E || typeof E.evaluate !== "function") {
  console.error("ENGINE не найден в бандле");
  process.exit(1);
}

const cases = JSON.parse(fs.readFileSync(path.join(__dirname, "cases.json"), "utf8"));
const rows = cases.map((c) => {
  const r = E.evaluate({ ...E.emptyAnswers, ...c.a });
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
