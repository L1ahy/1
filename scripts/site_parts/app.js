(function () {
"use strict";
const E = window.ENGINE;

// ============================================================
// Иконки (инлайн SVG, без внешних зависимостей)
// ============================================================
const ICONS = {
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><line x1="9" y1="7" x2="15" y2="7"/><line x1="9" y1="12" x2="9.01" y2="12"/><line x1="12" y1="12" x2="12.01" y2="12"/><line x1="15" y1="12" x2="15.01" y2="12"/><line x1="9" y1="16" x2="9.01" y2="16"/><line x1="12" y1="16" x2="12.01" y2="16"/><line x1="15" y1="16" x2="15.01" y2="16"/>',
  store: '<path d="M4 9 L5 4 H19 L20 9"/><path d="M4 9 a2.5 2.5 0 0 0 5 0 a2.5 2.5 0 0 0 5 0 a2.5 2.5 0 0 0 4.9.4"/><path d="M5 13 V20 H19 V13"/><path d="M9 20 V15 H15 V20"/>',
  clipboard: '<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><line x1="9" y1="11" x2="15" y2="11"/><line x1="9" y1="15" x2="15" y2="15"/>',
  book: '<path d="M4 5 a2 2 0 0 1 2 -2 h14 v18 h-14 a2 2 0 0 1 -2 -2 z"/><path d="M4 19 a2 2 0 0 1 2 -2 h14"/>',
  arrowL: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  arrowR: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  print: '<polyline points="6 9 6 3 18 3 18 9"/><path d="M6 18 H4 a2 2 0 0 1 -2 -2 v-5 a2 2 0 0 1 2 -2 h16 a2 2 0 0 1 2 2 v5 a2 2 0 0 1 -2 2 h-2"/><rect x="6" y="14" width="12" height="8"/>',
  refresh: '<polyline points="1 4 1 10 7 10"/><path d="M3.5 15 a9 9 0 1 0 2.1 -9.4 L1 10"/>',
  warn: '<path d="M10.3 3.8 L1.8 18 a2 2 0 0 0 1.7 3 h17 a2 2 0 0 0 1.7 -3 L13.7 3.8 a2 2 0 0 0 -3.4 0 z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6 v14 a2 2 0 0 1 -2 2 H7 a2 2 0 0 1 -2 -2 V6 m3 0 V4 a2 2 0 0 1 2 -2 h4 a2 2 0 0 1 2 2 v2"/>',
  play: '<polygon points="7 4 20 12 7 20"/>',
  percent: '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  award: '<circle cx="12" cy="8" r="6"/><polyline points="8.5 13 7 22 12 19 17 22 15.5 13"/>',
  scale: '<line x1="12" y1="3" x2="12" y2="21"/><line x1="5" y1="7" x2="19" y2="7"/><path d="M7 7 l-3 6 a3.5 3.5 0 0 0 6 0 z"/><path d="M17 7 l-3 6 a3.5 3.5 0 0 0 6 0 z"/><line x1="8" y1="21" x2="16" y2="21"/>',
  chart: '<line x1="3" y1="3" x2="3" y2="21"/><line x1="3" y1="21" x2="21" y2="21"/><polyline points="6 16 10 11 13 14 19 6"/>',
  list: '<line x1="9" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><line x1="9" y1="18" x2="21" y2="18"/><line x1="4" y1="6" x2="4.01" y2="6"/><line x1="4" y1="12" x2="4.01" y2="12"/><line x1="4" y1="18" x2="4.01" y2="18"/>',
  file: '<path d="M14 2 H6 a2 2 0 0 0 -2 2 v16 a2 2 0 0 0 2 2 h12 a2 2 0 0 0 2 -2 V8 z"/><polyline points="14 2 14 8 20 8"/>',
  banknote: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  shield: '<path d="M12 22 s8 -4 8 -10 V5 l-8 -3 -8 3 v7 c0 6 8 10 8 10 z"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="1"/><line x1="9" y1="7" x2="9.01" y2="7"/><line x1="15" y1="7" x2="15.01" y2="7"/><line x1="9" y1="11" x2="9.01" y2="11"/><line x1="15" y1="11" x2="15.01" y2="11"/><line x1="9" y1="15" x2="9.01" y2="15"/><line x1="15" y1="15" x2="15.01" y2="15"/><line x1="9" y1="19" x2="15" y2="19"/>',
  flag: '<line x1="5" y1="21" x2="5" y2="4"/><path d="M5 4 h13 l-3 4 3 4 H5"/>',
};
function icon(name, size) {
  size = size || 20;
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
}

// ============================================================
// Константы
// ============================================================
const STEPS_MINE = ["О бизнесе", "Деньги", "Риски", "Активы", "Команда"];
const STEPS_THEIRS = ["О бизнесе", "Деньги", "Риски", "Активы", "Объявление"];
const PURPOSE_LABELS = { sell: "продажа", buy: "покупка по объявлению", bank: "оценка для банка", inherit: "наследство, раздел", curious: "для себя" };
const PURPOSES_MINE = [
  { v: "sell", label: "Хочу продать бизнес и понять справедливую цену" },
  { v: "bank", label: "Нужна для банка, кредита или инвестора" },
  { v: "inherit", label: "Наследство, развод или раздел имущества" },
  { v: "curious", label: "Просто хочу понять, сколько стоит моё дело" },
];
const GRADE_COLORS = { A: "#4ADE80", B: "#4C8DFF", C: "#FACC15", D: "#F87171" };
const HOW_STEPS = [
  { n: "1", title: "Отвечаете на вопросы", desc: "10–12 минут простыми словами: прибыль, риски, помещение, команда" },
  { n: "2", title: "Система считает", desc: "4 метода, защитные пределы и перекрёстные проверки — по формулам из «Методики»" },
  { n: "3", title: "Получаете досье", desc: "Диапазон цены, уровень бизнеса, красные флаги, торговый план и отчёт в PDF" },
];
const FEATURES = [
  { ic: "percent", title: "4 метода расчёта", desc: "Мультипликаторный — основной, DCF, чистые активы и окупаемость как перекрёстная проверка" },
  { ic: "award", title: "Уровень бизнеса A–D", desc: "Индекс 0–100 по 13 факторам: сразу видно, ликвидный актив перед вами или риск" },
  { ic: "scale", title: "Торговый план", desc: "Старт торга, цель и предел — с опорой на расчёт, а не на интуицию" },
  { ic: "chart", title: "Чувствительность", desc: "Что будет с ценой, если прибыль ±10% или ±20%: трезвый взгляд при торге и кредите" },
  { ic: "list", title: "План действий", desc: "Персональные советы с эффектом в деньгах: быстрые победы и стратегия" },
  { ic: "file", title: "Отчёт в PDF", desc: "Кнопка «Печать / PDF» собирает готовый документ с формулами и дисклеймером" },
];
const DEMO_CASES = [
  { id: "cafe", title: "Кофейня", desc: "владелец, продажа · рост и репутация — плюсы",
    a: { scenario: "mine", purpose: "sell", industry: "cafe", age: "3to5", profitKnown: "profit", profit: 1800000, salarySeparated: true, evenness: "even", trend: "growth", seasonality: "none", ownerDep: "middle", sourceDep: "none", lease: "long", equipment: 900000, employees: "team", reputation: "good" } },
  { id: "auto", title: "Автосервис с Авито", desc: "проверка цены 6 млн · дисконт −30%",
    a: { scenario: "theirs", purpose: "buy", industry: "auto", age: "gt5", profitKnown: "profit", profit: 2500000, docsConfirmed: false, askingPrice: 6000000, trend: "stable", seasonality: "none", ownerDep: "none", sourceDep: "none", lease: "long", evenness: "waves", employees: "few", reputation: "neutral" } },
  { id: "school", title: "Онлайн-школа", desc: "инвестор · красный флаг владельца",
    a: { scenario: "theirs", purpose: "buy", industry: "school", age: "1to2", profitKnown: "profit", profit: 3000000, docsConfirmed: true, askingPrice: 5500000, trend: "growth", seasonality: "none", ownerDep: "full", sourceDep: "none", lease: "long", evenness: "even", employees: "team", reputation: "neutral" } },
  { id: "mpl", title: "Магазин на маркетплейсе", desc: "проверка цены 4 млн · оценка по выручке",
    a: { scenario: "theirs", purpose: "buy", industry: "marketplace", age: "3to5", profitKnown: "revenue", revenue: 8000000, docsConfirmed: true, askingPrice: 4000000, trend: "stable", seasonality: "none", ownerDep: "none", sourceDep: "critical", lease: "long", inventory: 600000, evenness: "waves", employees: "few", reputation: "neutral" } },
  { id: "reverse", title: "Кофейня за 7 млн без цифр", desc: "обратная задача · порог прибыли от цены",
    a: { scenario: "theirs", purpose: "buy", industry: "cafe", age: "3to5", profitKnown: "reverse", askingPrice: 7000000, trend: "growth", seasonality: "none", ownerDep: "middle", sourceDep: "none", lease: "long", evenness: "waves", employees: "few", reputation: "neutral" } },
  { id: "solo", title: "Сантехник-самозанятый", desc: "микробизнес · низкая ликвидность, честный вердикт",
    a: { scenario: "mine", purpose: "curious", industry: "other", age: "3to5", profitKnown: "profit", profit: 700000, salarySeparated: true, evenness: "waves", trend: "stable", seasonality: "strong", ownerDep: "full", sourceDep: "none", lease: "short", employees: "solo", reputation: "good" } },
];

// ============================================================
// Состояние и хранилище
// ============================================================
let stage = "welcome";
let step = 0;
let a = Object.assign({}, E.emptyAnswers);
let res = null;
const DRAFT_KEY = "ocb-static-answers-v1";
const HIST_KEY = "ocb-static-history-v1";

function loadJSON(key, dflt) { try { const v = JSON.parse(localStorage.getItem(key)); return v === null || v === undefined ? dflt : v; } catch (e) { return dflt; } }
function saveJSON(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
function readHistory() { const l = loadJSON(HIST_KEY, []); return Array.isArray(l) ? l.slice(0, 12) : []; }
function writeHistory(l) { saveJSON(HIST_KEY, l.slice(0, 12)); }

// ============================================================
// Утилиты
// ============================================================
function fmtDigits(n) { try { return new Intl.NumberFormat("ru-RU").format(n); } catch (e) { return String(n); } }
function parseNum(s) { const n = Number(String(s).replace(/[\s\u00A0]/g, "").replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : 0; }

function optionList(key, options) {
  const cur = a[key];
  let html = '<div class="opts">';
  for (const o of options) {
    const act = String(cur) === String(o.v);
    html += '<button type="button" class="opt' + (act ? " active" : "") + '" data-act="set" data-k="' + key + '" data-v="' + o.v + '" aria-pressed="' + act + '">' +
      '<span class="opt-row"><span class="dot"></span><span class="opt-label">' + o.label +
      (o.hint ? '<span class="opt-hint">' + o.hint + "</span>" : "") + "</span></span></button>";
  }
  return html + "</div>";
}
function moneyField(key, placeholder, required, hint) {
  const val = a[key] > 0 ? fmtDigits(a[key]) : "";
  return "<div class='q'>" +
    "<div class='money'><input inputmode='numeric' data-money='" + key + "' value='" + val + "' placeholder='" + placeholder + "' autocomplete='off'>" +
    "<span class='cur'>₽</span></div>" +
    "<div class='money-hint' data-hint='" + key + "'>" + (a[key] > 0 ? "≈ " + E.fmtMln(a[key]) : "") + "</div>" +
    (hint ? "<div class='q-hint'>" + hint + "</div>" : "") +
    (required ? "<div class='q-hint' data-req='" + key + "'></div>" : "") +
    "</div>";
}
function Q(title, inner, hint, required) {
  return "<div class='q'><p class='q-title'>" + title + (required === false ? "" : "<span class='q-req'>обязательно</span>") + "</p>" +
    (hint ? "<p class='q-hint'>" + hint + "</p>" : "") + inner + "</div>";
}

// ============================================================
// Каркас
// ============================================================
function topbarHTML() {
  return "<header class='topbar no-print'><div class='topbar-in'>" +
    "<button type='button' class='logo' data-act='home' aria-label='На главную'>" + icon("calc", 20) + "<span>Оцени<b>Бизнес</b></span></button>" +
    "<div class='topbar-actions'><button type='button' class='btn-ghost-sm' data-act='methodology'>" + icon("book", 14) + " Методика</button></div>" +
    "</div></header>";
}
function footHTML() {
  return "<footer class='foot no-print'>ОцениБизнес · система оценки стоимости малого бизнеса · 2026 · расчёт не заменяет отчёт об оценке по 135-ФЗ</footer>";
}
function render() {
  const root = document.getElementById("app-root");
  let body = "";
  if (stage === "welcome") body = renderWelcome();
  else if (stage === "wizard") body = renderWizard();
  else if (stage === "result") body = renderResultScreen();
  else if (stage === "methodology") body = renderMethodology();
  root.innerHTML = topbarHTML() + "<main class='no-print'><div class='screen-pad'>" + body + "</div>" + footHTML() + "</main>";
  window.scrollTo(0, 0);
  if (stage === "wizard") saveJSON(DRAFT_KEY, { a: a, step: step });
  if (stage === "result" && res) buildReportSheet();
}

// ============================================================
// Приветствие
// ============================================================
function renderWelcome() {
  const hist = readHistory();
  const draft = loadJSON(DRAFT_KEY, null);
  const hasDraft = draft && draft.a && draft.a.industry;
  let html = "<div class='wrap'>";

  html += "<div class='hero'>" +
    "<div class='hero-badge'>" + icon("calc", 16) + " Система оценки · 4 метода · уровень A–D · план действий</div>" +
    "<h1>Сколько стоит <b>ваш бизнес</b>?</h1>" +
    "<p class='hero-sub'>Не просто калькулятор, а полноценная система: диапазон цены по формулам, индекс привлекательности, красные флаги, торговый план и персональные советы. Без экономических терминов.</p>" +
    "</div>";

  html += "<div class='scenario-grid'>" +
    "<button type='button' class='sc-card' data-act='start' data-sc='mine'>" +
    "<span class='icon-tile'>" + icon("store", 22) + "</span>" +
    "<h2>Моё дело</h2><p>Оценить свой бизнес: перед продажей, для банка, для раздела имущества или просто «для себя»</p></button>" +
    "<button type='button' class='sc-card' data-act='start' data-sc='theirs'>" +
    "<span class='icon-tile'>" + icon("clipboard", 22) + "</span>" +
    "<h2>Чужое по объявлению</h2><p>Проверить объявление о продаже: не завышена ли цена, какие риски и как торговаться. Даже если продавец не показывает цифры</p></button>" +
    "</div>";

  html += "<div class='how'><h3>Как это работает</h3><div class='how-grid'>";
  for (const s of HOW_STEPS) html += "<div class='how-item'><span class='how-num'>" + s.n + "</span><div><b>" + s.title + "</b><span>" + s.desc + "</span></div></div>";
  html += "</div></div>";

  html += "<div class='features'>";
  for (const f of FEATURES) html += "<div class='feat'><span class='ic'>" + icon(f.ic, 20) + "</span><b>" + f.title + "</b><p>" + f.desc + "</p></div>";
  html += "</div>";

  if (hist.length > 0) {
    html += "<div class='hist-head'><h3>" + icon("play", 16) + " Мои оценки</h3><span class='hist-count'>" + hist.length + " из 12 · хранятся в этом браузере</span></div>";
    for (let i = 0; i < hist.length; i++) {
      const h = hist[i];
      const ind = (E.INDUSTRIES.find(function (x) { return x.id === h.a.industry; }) || {}).label || "—";
      const date = new Date(h.ts).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
      const range = h.mode === "reverse"
        ? "цена " + fmtDigits(h.a.askingPrice) + " ₽ · от обратного"
        : fmtDigits(h.lo) + " — " + fmtDigits(h.hi) + " ₽";
      const badge = h.grade ? "<span class='grade-badge' style='border-color:" + GRADE_COLORS[h.grade] + "55;color:" + GRADE_COLORS[h.grade] + ";background:" + GRADE_COLORS[h.grade] + "14'>" + h.grade + "</span>" : "";
      html += "<div class='hist-item'><div class='hist-main'><b>" + ind + "</b><span>" + (h.a.scenario === "mine" ? "моё дело" : "чужое по объявлению") + " · " + date + " · " + range + "</span></div>" +
        badge + "<button type='button' class='hist-open' data-act='hist-open' data-i='" + i + "'>Открыть</button>" +
        "<button type='button' class='hist-del' data-act='hist-del' data-i='" + i + "' aria-label='Удалить из истории'>" + icon("trash", 14) + "</button></div>";
    }
  }

  if (hasDraft) {
    const ind = (E.INDUSTRIES.find(function (x) { return x.id === draft.a.industry; }) || {}).label || "";
    html += "<button type='button' class='resume-btn' data-act='resume'>" + icon("play", 20) +
      "<span>Продолжить прошлую оценку: <b>" + ind + "</b> · шаг " + ((draft.step || 0) + 1) + "</span></button>";
  }

  html += "<div class='demos'><p class='demos-label'>Или проверьте расчёт на готовых примерах</p><div class='demo-grid three'>";
  for (let i = 0; i < DEMO_CASES.length; i++) {
    const p = DEMO_CASES[i];
    html += "<button type='button' class='demo-btn' data-act='preset' data-i='" + i + "'><b>" + p.title + "</b><span>" + p.desc + "</span></button>";
  }
  html += "</div><p class='demo-note'>Результат — оценочная прикидка, а не отчёт об оценке по 135-ФЗ</p></div>";

  html += "</div>";
  return html;
}

// ============================================================
// Визард
// ============================================================
function stepsNames() { return a.scenario === "theirs" ? STEPS_THEIRS : STEPS_MINE; }

function canNext() {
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

function renderWizard() {
  const names = stepsNames();
  const icons5 = ["store", "banknote", "shield", "building", "clipboard"];
  let html = "<div class='wrap-narrow'>";
  html += "<div class='wiz-top'><span class='lbl'>" + icon(icons5[step] || "calc", 18) +
    " " + (a.scenario === "mine" ? "Моё дело" : "Чужое по объявлению") + " · шаг " + (step + 1) + " из " + names.length +
    "</span><span class='stname'>" + names[step] + "</span></div>";
  html += "<div class='progress'><i style='width:" + (((step + 1) / names.length) * 100) + "%'></i></div>";
  html += "<div id='wiz-body'>" + stepContent() + "</div>";
  const err = canNext();
  html += "<div class='wiz-nav'>" +
    (step > 0 ? "<button type='button' class='btn btn-outline' data-act='back'>" + icon("arrowL", 16) + " Назад</button>" : "") +
    "<button type='button' class='btn btn-primary' id='wiz-next' data-act='next' " + (err ? "disabled" : "") + ">" +
    (step === names.length - 1 ? "Рассчитать" : "Далее") + " " + icon("arrowR", 16) + "</button></div>";
  html += "<p class='wiz-err' id='wiz-err'" + (err ? "" : " style='display:none'") + ">" + (err || "") + "</p>";
  html += "<button type='button' class='restart-link' data-act='restart'>" + icon("refresh", 14) + " Начать сначала</button>";
  html += "</div>";
  return html;
}

function stepContent() {
  let html = "";
  if (step === 0) {
    html += Q("Что это за бизнес?", optionList("industry", E.INDUSTRIES.map(function (i) { return { v: i.id, label: i.label }; })), "От отрасли зависит главный коэффициент оценки");
    html += Q("Сколько лет работает бизнес?", optionList("age", [
      { v: "lt1", label: "Меньше 1 года" },
      { v: "1to2", label: "1–2 года" },
      { v: "3to5", label: "3–5 лет" },
      { v: "gt5", label: "Больше 5 лет" },
    ]), "Возраст — фактор доверия: молодой бизнес рискованнее");
    if (a.scenario === "mine") {
      html += Q("Зачем вам оценка?", optionList("purpose", PURPOSES_MINE));
    } else {
      html += "<div class='note-card'>Цель — проверка объявления перед покупкой: сравним цену продавца с расчётным диапазоном, соберём чек-лист проверки и торговый план.</div>";
    }
  }
  if (step === 1) {
    const opts = [
      { v: "profit", label: a.scenario === "theirs" ? "Продавец называет прибыль" : "Знаю прибыль — сколько остаётся после всех расходов" },
      { v: "revenue", label: "Известна только выручка — сколько пришло от клиентов", hint: "Оценим прибыль через типичную маржинальность отрасли" },
    ];
    if (a.scenario === "theirs") opts.push({ v: "reverse", label: "Цифр нет — проверить цену от обратного", hint: "Посчитаем, какую прибыль должен показывать бизнес, чтобы цена была честной" });
    html += Q("Что вы знаете о деньгах бизнеса?", optionList("profitKnown", opts), "Посмотрите в выписке по счёту, кассе или отчёте площадки за 12 месяцев");
    if (a.profitKnown === "profit") {
      html += moneyField("profit", "Например, 1 800 000", true, a.scenario === "theirs" ? "Прибыль, которую заявляет продавец, за год" : "Чистая прибыль за год: вся выручка минус все расходы, включая ваши покупки и налоги");
    }
    if (a.profitKnown === "revenue") {
      html += moneyField("revenue", "Например, 8 000 000", true, "Выручка за год, до вычета расходов");
    }
    if (a.profitKnown === "reverse") {
      html += "<div class='note-card blue'>Обратная задача: впишете цену из объявления на последнем шаге, а система посчитает порог прибыли — минимальный доход, при котором объявление честное. Порог сверьте с выпиской продавца, когда получите её.</div>";
    }
    if (a.scenario === "mine") {
      html += Q("Вы платите себе зарплату отдельно?", optionList("salarySeparated", [
        { v: "false", label: "Нет, прибыль и есть мой доход" },
        { v: "true", label: "Да, плачу себе зарплату отдельно" },
      ]), "Если вы «живёте с бизнеса», но зарплату не выделяете — часть прибыли это ваш труд, и она не продаётся покупателю");
    }
    html += Q("Насколько ровный доход по месяцам?", optionList("evenness", [
      { v: "even", label: "Почти одинаковый каждый месяц" },
      { v: "waves", label: "Есть качели, но без провалов в убыток" },
      { v: "gaps", label: "Бывают месяцы почти без дохода или в минус" },
    ]), "Сравните лучший и худший месяц последнего года");
  }
  if (step === 2) {
    html += Q("Что происходит с выручкой за последние 2 года?", optionList("trend", [
      { v: "growth", label: "Растёт заметно (более 10% в год)" },
      { v: "stable", label: "Держится на одном уровне" },
      { v: "slowDown", label: "Понемногу падает" },
      { v: "fastDown", label: "Падает сильно — рынок уходит или пришёл конкурент" },
    ]), "Покупатель платит за будущее, а не за прошлое");
    html += Q("Есть ли сильная сезонность?", optionList("seasonality", [
      { v: "none", label: "Нет, работает ровно весь год" },
      { v: "weak", label: "Есть, но в низкие месяцы всё равно в плюсе" },
      { v: "strong", label: "Да, сильная: полгода кормит, полгода выживаем" },
    ]), "«Сильная» — когда 2–3 месяца дают больше половины годового дохода");
    html += Q("Насколько бизнес зависит от владельца лично?", optionList("ownerDep", [
      { v: "none", label: "Почти не зависит: есть управляющий и команда" },
      { v: "middle", label: "Средне: ключевые отношения веду я, но процессы налажены" },
      { v: "full", label: "Полностью: без меня остановится за 1–2 месяца" },
    ]), "Если владелец уходит — клиент уходит. Это заметно снижает цену");
    html += Q("Есть ли зависимость от одного источника?", optionList("sourceDep", [
      { v: "none", label: "Нет, источников много" },
      { v: "compensable", label: "Есть, но потерю компенсирую за пару месяцев" },
      { v: "critical", label: "Да, при потере бизнес просядет сильно" },
    ]), "Клиент, поставщик, площадка или личный бренд, дающие больше 30–40% оборота");
  }
  if (step === 3) {
    html += Q("Помещение — своё или аренда?", optionList("lease", [
      { v: "own", label: "Собственное помещение (входит в продажу)" },
      { v: "long", label: "Аренда, договор на 3+ года" },
      { v: "short", label: "Аренда до года или грозят поднять ставку" },
    ]), "Длинный договор аренды — плюс: место гарантировано");
    if (a.lease === "own") {
      html += moneyField("premisesValue", "Например, 6 000 000", true, "Рыночная стоимость помещения. Обязательное поле: помещение — главный актив. Ориентир — цена похожих объектов в вашем районе");
    }
    html += Q("Активы, входящие в продажу", "<div class='multi-money'>" +
      "<div class='money'><input inputmode='numeric' data-money='equipment' value='" + (a.equipment > 0 ? fmtDigits(a.equipment) : "") + "' placeholder='Оборудование, ₽' autocomplete='off'><span class='cur'>₽</span></div><div class='money-hint' data-hint='equipment'>" + (a.equipment > 0 ? "≈ " + E.fmtMln(a.equipment) : "") + "</div>" +
      "<div class='money'><input inputmode='numeric' data-money='inventory' value='" + (a.inventory > 0 ? fmtDigits(a.inventory) : "") + "' placeholder='Товарный запас, ₽' autocomplete='off'><span class='cur'>₽</span></div><div class='money-hint' data-hint='inventory'>" + (a.inventory > 0 ? "≈ " + E.fmtMln(a.inventory) : "") + "</div>" +
      "<div class='money'><input inputmode='numeric' data-money='transport' value='" + (a.transport > 0 ? fmtDigits(a.transport) : "") + "' placeholder='Транспорт, ₽' autocomplete='off'><span class='cur'>₽</span></div><div class='money-hint' data-hint='transport'>" + (a.transport > 0 ? "≈ " + E.fmtMln(a.transport) : "") + "</div>" +
      "</div>", "Ориентир — цены б/у на объявлениях; товар — по закупочным ценам. Можно пропустить", false);
    html += moneyField("debts", "Общая сумма долгов, ₽ (0 — если нет)", false, "Кредиты, налоговые задолженности, долги поставщикам — то, что перейдёт покупателю. Можно пропустить");
    html += moneyField("leasingDebt", "Остаток лизинговых платежей, ₽ (0 — если нет)", false, "Лизинговое имущество не входит в цену — это обязательство. Можно пропустить");
  }
  if (step === 4 && a.scenario === "mine") {
    html += moneyField("startupCost", "Стоимость открытия с нуля, ₽", false, "Сколько стоило бы открыть такой же бизнес с нуля: ремонт, оборудование, лицензии, первые месяцы работы. Помогает оценить премию за готовый бизнес. Можно пропустить");
    html += Q("Сколько постоянных сотрудников?", optionList("employees", [
      { v: "solo", label: "Работаю один / вся семья" },
      { v: "few", label: "1–3 сотрудника, заменить легко" },
      { v: "team", label: "4–10 сотрудников, есть замены и инструкции" },
      { v: "manager", label: "Больше 10 сотрудников, есть управляющий" },
    ]));
    html += Q("Что говорят клиенты и репутация?", optionList("reputation", [
      { v: "good", label: "База постоянных клиентов и хорошие отзывы" },
      { v: "neutral", label: "Клиенты в основном разовые, репутация нейтральная" },
      { v: "bad", label: "Есть претензии или негативные отзывы" },
    ]));
  }
  if (step === 4 && a.scenario === "theirs") {
    html += moneyField("askingPrice", "Цена из объявления, ₽", true, a.profitKnown === "reverse" ? "Какую цену просит продавец — это основа обратного расчёта" : "Какую цену просит продавец в объявлении");
    if (a.profitKnown !== "reverse") {
      html += Q("Продавец подтверждает цифры документами?", optionList("docsConfirmed", [
        { v: "true", label: "Да, показывает выписку или отчёты площадки" },
        { v: "false", label: "Нет, только слова" },
      ]), "Выписка по счёту за 12 месяцев или отчёт площадки. Отказ показывать — красный флаг: движок применит дисконт минус 30%");
    } else {
      html += "<div class='note-card'>Так как цифр нет, система посчитает порог прибыли от обратного: какую минимальную прибыль должен показывать бизнес, чтобы цена в объявлении была честной. Вопрос о подтверждении документов не нужен — его вы зададите продавцу сами.</div>";
    }
  }
  return html;
}

function updateWizError() {
  const err = canNext();
  const errEl = document.getElementById("wiz-err");
  const btn = document.getElementById("wiz-next");
  if (errEl) { errEl.textContent = err || ""; errEl.style.display = err ? "" : "none"; }
  if (btn) { if (err) btn.setAttribute("disabled", ""); else btn.removeAttribute("disabled"); }
}

// ============================================================
// Результат
// ============================================================
function finish() {
  res = E.evaluate(a);
  const entry = {
    id: Date.now().toString(36), ts: Date.now(), a: a,
    lo: res.lo, hi: res.hi, mid: res.mid,
    score: res.score, grade: res.grade, mode: res.mode,
  };
  const key = JSON.stringify(entry.a);
  const rest = readHistory().filter(function (e) { return JSON.stringify(e.a) !== key; });
  writeHistory([entry].concat(rest));
  stage = "result";
  render();
}

function chipsHTML() {
  const ind = (E.INDUSTRIES.find(function (x) { return x.id === a.industry; }) || {}).label || "—";
  return "<div class='chips'><span class='chip'>" + ind + "</span>" +
    "<span class='chip'>" + (a.scenario === "mine" ? "моё дело" : "чужое по объявлению") + "</span>" +
    (a.purpose ? "<span class='chip'>" + PURPOSE_LABELS[a.purpose] + "</span>" : "") + "</div>";
}
function resActionsHTML() {
  return "<div class='res-actions'>" +
    "<button type='button' class='btn-ghost-sm' data-act='to-last'>" + icon("arrowL", 14) + " К вопросам</button>" +
    "<button type='button' class='btn-ghost-sm' data-act='print'>" + icon("print", 14) + " Печать / PDF</button>" +
    "<button type='button' class='btn-ghost-sm' data-act='restart'>" + icon("refresh", 14) + " Начать сначала</button></div>";
}
function basisTagHTML(basis) {
  if (basis === "confirmed") return "<span class='basis-tag basis-ok'>Прибыль принята в расчёт как есть</span>";
  if (basis === "declared") return "<span class='basis-tag basis-low'>Цифры не подтверждены документами — в расчёте скидка −30%</span>";
  return "<span class='basis-tag basis-mid'>Прибыль прикинута по выручке через маржу отрасли</span>";
}
function gaugeHTML(lo, hi, asking) {
  const max = Math.max(hi * 1.25, (asking || 0) * 1.1);
  const left = (lo / max) * 100;
  const width = ((hi - lo) / max) * 100;
  const askPos = asking > 0 ? Math.min((asking / max) * 100, 99) : null;
  let html = "<div class='gauge'><div class='gauge-bar'>" +
    "<div class='gauge-fill' style='left:" + left + "%;width:" + Math.max(width, 4) + "%'></div>";
  if (askPos !== null) html += "<div class='gauge-ask' style='left:" + askPos + "%'></div>";
  html += "</div><div class='gauge-labels'><span>0</span><span>" + E.fmtMln(max / 2) + "</span><span>" + E.fmtMln(max) + "</span></div>";
  if (askPos !== null) html += "<p class='gauge-note'>Жёлтая метка — цена из объявления</p>";
  return html + "</div>";
}
function ringHTML(score, grade) {
  const c = GRADE_COLORS[grade] || "#4C8DFF";
  const R = 52, C = 2 * Math.PI * R;
  const dash = (score / 100 * C).toFixed(1);
  return "<svg class='ring' viewBox='0 0 120 120' role='img' aria-label='Индекс " + score + " из 100'>" +
    "<circle cx='60' cy='60' r='" + R + "' stroke='#1E2D47' stroke-width='10' fill='none'/>" +
    "<circle cx='60' cy='60' r='" + R + "' stroke='" + c + "' stroke-width='10' fill='none' stroke-linecap='round' stroke-dasharray='" + dash + " " + C.toFixed(1) + "' transform='rotate(-90 60 60)'/>" +
    "<text x='60' y='66' text-anchor='middle' class='ring-num'>" + score + "</text>" +
    "<text x='60' y='84' text-anchor='middle' class='ring-sub'>из 100</text></svg>";
}
function flagHTML(f) {
  return "<div class='flag flag-" + f.level + "'><span class='fi'>" + icon("warn", 16) + "</span><span>" + f.text + "</span></div>";
}
function deltaCls(x) { return x > 0 ? "pos" : x < 0 ? "neg" : "zer"; }
function signStr(x) { return (x > 0 ? "+" : "") + x; }

function renderResultScreen() {
  if (!res) return "";
  const ind = (E.INDUSTRIES.find(function (x) { return x.id === a.industry; }) || {}).label || "—";
  return "<div class='wrap'>" + chipsHTML() + resActionsHTML() + (res.mode === "reverse" ? renderReverse(ind) : renderStandard(ind)) + "</div>";
}

function renderStandard(ind) {
  let html = "";
  // 1. Расчётная стоимость
  html += "<div class='card'><h3><span class='num'>1</span>Расчётная стоимость" +
    (a.scenario === "theirs" && a.askingPrice > 0 ? " · продавец просит " + E.fmtMln(a.askingPrice) : "") + "</h3>";
  html += "<div class='big-range'>от " + E.fmtMln(res.lo) + " до " + E.fmtMln(res.hi) +
    "<small>середина диапазона ≈ " + E.fmtMln(res.mid) +
    (res.paybackYears !== null ? " · окупаемость при средней цене ≈ " + res.paybackYears.toFixed(1).replace(".", ",") + " лет" : "") +
    "</small></div>";
  html += basisTagHTML(res.profitBasis);
  html += gaugeHTML(res.lo, res.hi, res.askingPrice);
  if (res.paybackVerdict) html += "<p class='verdict-text'>" + res.paybackVerdict + "</p>";
  html += "</div>";

  // 2. Уровень бизнеса + вердикт по цели
  html += "<div class='res-grid'>";
  html += "<div class='card'><h3><span class='num'>2</span>Уровень бизнеса</h3>";
  html += "<div class='score-wrap'>" + ringHTML(res.score, res.grade) + "<div>" +
    "<div class='grade-line' style='color:" + GRADE_COLORS[res.grade] + "'>" + res.gradeLabel + "</div>" +
    "<div class='score-note'>" + res.gradeNote + "</div>";
  html += "<details class='parts'><summary>За счёт чего этот балл (" + res.scoreParts.length + " факторов)</summary>";
  for (const p of res.scoreParts) {
    html += "<div class='part-row'><span>" + p.label + "</span><b class='" + deltaCls(p.delta) + "'>" + signStr(p.delta) + "</b></div>";
  }
  html += "</details></div></div></div>";

  html += "<div class='card'><h3><span class='num'>3</span>Вердикт по цели</h3><div class='verdict-text'>" + res.purposeNote + "</div>";
  if (res.bankNote) html += "<div class='subnote'><b>Что важно для банка</b><br>" + res.bankNote.join("<br>") + "</div>";
  if (res.liquidityNote) html += "<div class='subnote'><b>Честно о ликвидности.</b> " + res.liquidityNote + "</div>";
  if (res.startupCompare) html += "<div class='subnote'><b>Сравнение с открытием с нуля.</b> " + res.startupCompare.text + "</div>";
  html += "</div></div>";

  // Сравнение с объявлением + торговый план
  if (res.comparison) {
    const kindCls = { ok: "cmp-ok", trade: "cmp-trade", risk: "cmp-risk", below: "cmp-below" }[res.comparison.kind];
    html += "<div class='cmp " + kindCls + "'><div class='cmp-title'>" + res.comparison.title + "</div><div class='cmp-text'>" + res.comparison.text + "</div>";
    if (res.negotiation) {
      html += "<div class='nego'>" +
        "<div class='nego-cell'><span>Старт торга</span><b>" + res.negotiation.open + "</b></div>" +
        "<div class='nego-cell'><span>Цель</span><b>" + res.negotiation.target + "</b></div>" +
        "<div class='nego-cell'><span>Предел</span><b>" + res.negotiation.limit + "</b></div></div>" +
        "<p class='nego-note'>" + res.negotiation.note + "</p>";
    }
    html += "</div>";
  }

  // Флаги
  if (res.flags.length) {
    html += "<div class='section-title'>" + icon("flag", 18) + " Красные флаги</div>";
    for (const f of res.flags) html += flagHTML(f);
  }

  // Факторы
  html += "<div class='card'><h3><span class='num'>4</span>Что повышает и что снижает цену</h3><div class='factors'>";
  html += "<div class='fac-col'><h4 class='pos'>Повышает</h4>";
  html += res.upFactors.length ? res.upFactors.map(function (t) { return "<div class='fac-item'><span class='sign pos'>+</span><span>" + t + "</span></div>"; }).join("") : "<div class='fac-item'><span class='sign zer'>0</span><span>сильных плюсов не найдено</span></div>";
  html += "</div><div class='fac-col'><h4 class='neg'>Снижает</h4>";
  html += res.downFactors.length ? res.downFactors.map(function (t) { return "<div class='fac-item'><span class='sign neg'>−</span><span>" + t + "</span></div>"; }).join("") : "<div class='fac-item'><span class='sign zer'>0</span><span>серьёзных минусов не найдено</span></div>";
  html += "</div></div></div>";

  // Чувствительность
  html += "<div class='card'><h3><span class='num'>5</span>Чувствительность: что если прибыль изменится</h3>" +
    "<table class='sens-table'><tr><th>Сценарий</th><th>Диапазон цены</th><th>К текущей середине</th></tr>";
  for (const s of res.sensitivity) {
    const d = res.mid > 0 ? Math.round((s.mid - res.mid) / res.mid * 100) : 0;
    html += "<tr><td>" + s.label + "</td><td>" + E.fmtRangeMln(s.lo, s.hi) + "</td><td class='" + deltaCls(d) + "'>" + signStr(d) + "%</td></tr>";
  }
  html += "</table></div>";

  // Методы + сходимость
  html += "<div class='card'><h3><span class='num'>6</span>Свод методов расчёта</h3>";
  for (const m of res.methods) {
    html += "<div class='method'><div class='method-label'><span>" + m.label + "</span><span class='method-value'>" + m.value + "</span></div>" +
      "<div class='method-formula'>" + m.formula + "</div><div class='method-note'>" + m.note + "</div></div>";
  }
  if (res.consensus.length) html += "<ul class='consent'>" + res.consensus.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
  html += "</div>";

  // Разбор по формулам
  html += "<div class='card'><h3><span class='num'>7</span>Разбор по формулам</h3>";
  for (let i = 0; i < res.formulaSteps.length; i++) {
    const st = res.formulaSteps[i];
    html += "<details class='step-block'" + (i === 0 ? " open" : "") + "><summary>" + st.title + "</summary><div class='step-lines'>" +
      st.lines.map(function (l) { return "<p>" + l + "</p>"; }).join("") + "</div></details>";
  }
  html += "</div>";

  // План действий
  html += "<div class='card'><h3><span class='num'>8</span>План действий</h3>";
  for (const ad of res.advice) {
    let dots = "<span class='eff-dots'>";
    for (let i = 1; i <= 3; i++) dots += "<span class='" + (i <= ad.effort ? "on" : "") + "'></span>";
    dots += "</span>";
    html += "<div class='advice'><div class='advice-title'>" + ad.title + "</div><div class='advice-detail'>" + ad.detail + "</div>" +
      "<div class='advice-meta'>" + dots + "<span>сложность</span>" +
      (ad.gainHi > 0 ? "<span class='gain-tag'>+" + ad.gainLo + "–" + ad.gainHi + "% к цене</span>" : "") +
      "<span>" + ad.time + "</span></div></div>";
  }
  if (res.advicePotential && res.advicePotential.to > res.advicePotential.from) {
    html += "<div class='potential'>Потенциал после выполнения плана: с <b>" + E.fmtMln(res.advicePotential.from) + "</b> до <b>" + E.fmtMln(res.advicePotential.to) + "</b>. Эффекты не складываются линейно — оценка уже с запасом на реальность</div>";
  }
  html += "</div>";

  // Чек-лист покупателя
  if (res.buyerChecklist.length) {
    html += "<div class='card'><h3><span class='num'>9</span>Чек-лист проверки перед сделкой</h3><ul class='checklist'>" +
      res.buyerChecklist.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div>";
  }

  // Допущения
  if (res.assumptions.length) {
    html += "<div class='card'><h3>Допущения расчёта</h3>" + res.assumptions.map(function (t) { return "<p class='assump'>" + t + "</p>"; }).join("") + "</div>";
  }

  html += "<div class='disclaimer'>" + E.DISCLAIMER + " Оценка строится только на ваших ответах и средних рыночных коэффициентах; она не учитывает юридическую проверку, налоги сделки и локальные особенности рынка.</div>";
  return html;
}

function renderReverse(ind) {
  let html = "";
  html += "<div class='card'><h3><span class='num'>1</span>Проверка от обратного</h3>";
  html += "<div class='cmp-title' style='margin-top:8px'>" + res.reverse.verdictTitle + "</div>";
  html += "<div class='cmp-text' style='margin-top:8px'>" + res.reverse.verdictText + "</div>";
  html += "<div class='thresh'><div class='thresh-cell'><span>Минимальная прибыль (по верхнему множителю)</span><b>" + E.fmtMln(res.reverse.needLo) + " в год</b></div>" +
    "<div class='thresh-cell'><span>Надёжный порог (по нижнему множителю)</span><b>" + E.fmtMln(res.reverse.needHi) + " в год</b></div></div>";
  html += "</div>";

  if (res.flags.length) { html += "<div class='section-title'>" + icon("flag", 18) + " Флаги проверки</div>"; for (const f of res.flags) html += flagHTML(f); }

  html += "<div class='card'><h3><span class='num'>2</span>Расчёт</h3>";
  for (const m of res.methods) {
    html += "<div class='method'><div class='method-label'><span>" + m.label + "</span><span class='method-value'>" + m.value + "</span></div>" +
      "<div class='method-formula'>" + m.formula + "</div><div class='method-note'>" + m.note + "</div></div>";
  }
  html += "</div>";

  html += "<div class='card'><h3><span class='num'>3</span>Разбор по формулам</h3>";
  for (let i = 0; i < res.formulaSteps.length; i++) {
    const st = res.formulaSteps[i];
    html += "<details class='step-block'" + (i === 0 ? " open" : "") + "><summary>" + st.title + "</summary><div class='step-lines'>" +
      st.lines.map(function (l) { return "<p>" + l + "</p>"; }).join("") + "</div></details>";
  }
  html += "</div>";

  html += "<div class='card'><h3><span class='num'>4</span>Что делать прямо сейчас</h3>";
  for (const ad of res.advice) {
    html += "<div class='advice'><div class='advice-title'>" + ad.title + "</div><div class='advice-detail'>" + ad.detail + "</div><div class='advice-meta'><span>" + ad.time + "</span></div></div>";
  }
  html += "</div>";

  if (res.buyerChecklist.length) {
    html += "<div class='card'><h3><span class='num'>5</span>Вопросы продавцу и чек-лист</h3><ul class='checklist'>" +
      res.reverse.questions.concat(res.buyerChecklist).map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div>";
  }
  if (res.assumptions.length) {
    html += "<div class='card'><h3>Допущения расчёта</h3>" + res.assumptions.map(function (t) { return "<p class='assump'>" + t + "</p>"; }).join("") + "</div>";
  }
  html += "<div class='disclaimer'>" + E.DISCLAIMER + "</div>";
  return html;
}

// ============================================================
// Методика
// ============================================================
function renderMethodology() {
  let html = "<div class='wrap'>";
  html += "<h1 style='font-size:26px;letter-spacing:-.3px'>Методика расчёта</h1>";
  html += "<p style='color:var(--head);margin-top:8px;font-size:14px'>Система считает цену четырьмя методами, сводит их в диапазон и присваивает бизнесу уровень. Ниже — все формулы и коэффициенты, без упрощений.</p>";

  html += "<div class='meth-card'><h3>Конвейер системы</h3><p>Сценарий (моё дело / чужое по объявлению) → анкета из 5 блоков (бизнес, деньги, риски, активы, команда/объявление) → нормализация прибыли → 4 метода расчёта → защитные пределы → сводный диапазон → уровень бизнеса (индекс 0–100 и класс A–D) → красные флаги → торговый план → персональный план действий.</p></div>";

  html += "<div class='meth-card'><h3>Метод 1. Мультипликаторный (основной)</h3>" +
    "<div class='meth-formula'>V = P × M(отрасль) × k + активы − долги</div>" +
    "<p>P — чистая годовая прибыль после нормализации. M — множитель отрасли: сколько годовых прибылей платят за готовый бизнес. k — произведение корректировок на риски. Нижняя граница итога не опускается ниже «активы − долги».</p>" +
    "<table class='tbl'><tr><th>Отрасль</th><th>Множитель</th><th>Маржа</th><th>Окупаемость</th></tr>";
  for (const i of E.INDUSTRIES) {
    html += "<tr><td>" + i.label + "</td><td>" + i.multLo.toFixed(1).replace(".", ",") + "–" + i.multHi.toFixed(1).replace(".", ",") + "</td><td>" + i.marginLabel + "</td><td>" + i.payback[0].toString().replace(".", ",") + "–" + i.payback[1].toString().replace(".", ",") + " лет</td></tr>";
  }
  html += "</table></div>";

  html += "<div class='meth-card'><h3>Нормализация прибыли</h3>" +
    "<p><b style='color:var(--text)'>1.</b> Прибыль подтверждена документами — берём как есть.<br>" +
    "<b style='color:var(--text)'>2.</b> Заявлена без документов — дисконт −30% (P × 0,70).<br>" +
    "<b style='color:var(--text)'>3.</b> Известна только выручка — P = выручка × маржа отрасли (диапазон из таблицы выше).</p></div>";

  html += "<div class='meth-card'><h3>Корректировки k (умножают обе границы)</h3>" +
    "<table class='tbl'><tr><th>Фактор</th><th>Коэффициент</th></tr>" +
    "<tr><td>Зарплата владельца не выделена</td><td>×0,80</td></tr>" +
    "<tr><td>Средняя зависимость от владельца</td><td>×0,85</td></tr>" +
    "<tr><td>Полная зависимость от владельца</td><td>×0,65…0,80</td></tr>" +
    "<tr><td>Сезонность слабая / сильная</td><td>×0,90…0,95 / ×0,80…0,90</td></tr>" +
    "<tr><td>Провалы в убыток по месяцам</td><td>×0,90</td></tr>" +
    "<tr><td>Растущая выручка</td><td>×1,10…1,25</td></tr>" +
    "<tr><td>Падение / сильное падение выручки</td><td>×0,70…0,85 / ×0,65…0,75</td></tr>" +
    "<tr><td>Один источник дохода (компенсируемая / критическая)</td><td>×0,85…0,95 / ×0,75…0,90</td></tr>" +
    "<tr><td>Аренда до года</td><td>×0,85…0,90</td></tr>" +
    "<tr><td>Бизнесу меньше года / 1–2 года</td><td>×0,85…0,95 / ×0,90…1,00</td></tr>" +
    "<tr><td>Репутация хорошая / негативная</td><td>×1,05…1,10 / ×0,85…0,95</td></tr></table>" +
    "<p><b style='color:var(--text)'>Защитные пределы:</b> суммарный дисконт не глубже −58% (k ≥ 0,42), суммарная премия не выше ×2,2. Дальше цену держат активы и ликвидность, а не скидки.</p></div>";

  html += "<div class='meth-card'><h3>Метод 2. Дисконтирование потоков (DCF)</h3>" +
    "<div class='meth-formula'>V = Σ CF₁…CF₅ ÷ (1+r)^t + CF₅ × M(нижний) ÷ (1+r)⁵</div>" +
    "<p>Горизонт 5 лет. Ставка r = 25% базово, надбавки: полная зависимость от владельца +3 п.п., один источник +3, сильное падение +2, нет документов +2, возраст меньше года +2; максимум 35%. Темп роста потока берётся от тренда: рост +8%, стабильно +3%, падение −6%…−12% с выходом к нулю.</p></div>";

  html += "<div class='meth-card'><h3>Метод 3. Чистые активы (ликвидационная планка)</h3>" +
    "<div class='meth-formula'>V_ликв = (оборудование + товар + транспорт + помещение) × 0,85 − долги</div>" +
    "<p>Дисконт 0,85 — активы продаются быстро и с потерей. Это планка: ниже неё продавать бессмысленно, выгоднее закрыться.</p></div>";

  html += "<div class='meth-card'><h3>Метод 4. Окупаемость</h3>" +
    "<div class='meth-formula'>T = средняя цена ÷ годовая прибыль</div>" +
    "<p>Норма окупаемости по отраслям — в таблице метода 1. Если расчётная окупаемость заметно длиннее нормы, верхнюю цену покупатель не примет.</p></div>";

  html += "<div class='meth-card'><h3>Уровень бизнеса: индекс 0–100 и класс A–D</h3>" +
    "<p>Стартовый балл — 40. Плюсы и минусы по 13 факторам: подтверждённость прибыли, тренд выручки, зависимость от владельца и от одного источника, сезонность и ровность дохода, помещение, возраст, репутация, команда, чистые активы, окупаемость. Классы: <b style='color:#4ADE80'>A ≥ 82</b> — ликвидный актив; <b style='color:#4C8DFF'>B ≥ 62</b> — здоровый бизнес; <b style='color:#FACC15'>C ≥ 42</b> — системные риски; <b style='color:#F87171'>D ниже</b> — высокий риск, продать дорого будет трудно.</p>" +
    "<p>Индекс — это карта торга: чем ниже уровень, тем реальнее цена у нижней границы диапазона, и тем дороже стоят действия из плана.</p></div>";

  html += "<div class='meth-card'><h3>Чего система не видит</h3>" +
    "<p>Налоги и расходы на сделку, юридическую чистоту документов, договорённости с конкретным покупателем, локальные особенности района. Для суда, банка и нотариуса нужен отчёт независимого оценщика.</p></div>";

  html += "<div class='disclaimer'>" + E.DISCLAIMER + "</div>";
  html += "</div>";
  return html;
}

// ============================================================
// Печатный отчёт
// ============================================================
function buildReportSheet() {
  const el = document.getElementById("report-sheet");
  const date = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  const ind = (E.INDUSTRIES.find(function (x) { return x.id === a.industry; }) || {}).label || "—";
  const AGE_L = { lt1: "меньше 1 года", "1to2": "1–2 года", "3to5": "3–5 лет", gt5: "больше 5 лет" };
  let html = "<h1>Отчёт об оценке стоимости бизнеса</h1>";
  html += "<p style='color:#555'>«ОцениБизнес» · " + date + " · информационная прикидка по ответам владельца/покупателя, не отчёт по 135-ФЗ</p>";
  html += "<h2>Исходные данные</h2>";
  const row = function (k, v) { return "<div class='rp-row'><span>" + k + "</span><b>" + v + "</b></div>"; };
  html += row("Сценарий", a.scenario === "mine" ? "оценка собственного дела" : "проверка чужого объявления") +
    row("Отрасль", ind) + row("Возраст бизнеса", AGE_L[a.age] || "—") +
    row("Цель", a.purpose ? PURPOSE_LABELS[a.purpose] : "—");

  if (res.mode === "reverse") {
    html += row("Цена из объявления", res.askingPrice > 0 ? fmtDigits(res.askingPrice) + " ₽" : "—");
    html += "<h2>Результат: порог прибыли</h2>";
    html += "<div class='rp-range'>" + E.fmtMln(res.reverse.needLo) + " — " + E.fmtMln(res.reverse.needHi) + " чистой прибыли в год</div>";
    html += "<p>Чтобы объявление было честным, бизнес должен приносить не меньше указанного порога. Сверьте с выпиской продавца за 12 месяцев.</p>";
  } else {
    const basisTxt = { confirmed: "подтверждена", declared: "заявлена без документов (−30%)", revenue: "рассчитана по выручке и марже отрасли" }[res.profitBasis];
    html += row("Прибыль в расчёте", E.fmtRangeMln(res.profitLo, res.profitHi) + " (" + basisTxt + ")") +
      row("Активы / долги", E.fmtRub(res.assets) + " / " + E.fmtRub(res.debts));
    html += "<h2>Результат</h2>";
    html += "<div class='rp-range'>от " + E.fmtMln(res.lo) + " до " + E.fmtMln(res.hi) + " (середина " + E.fmtMln(res.mid) + ")</div>";
    if (res.score !== null) html += row("Уровень бизнеса", "индекс " + res.score + " из 100 · класс " + res.grade + " · " + (res.gradeLabel || "").replace(/^[A-D] · /, "")) +
      row("Окупаемость", res.paybackYears !== null ? "≈ " + res.paybackYears.toFixed(1).replace(".", ",") + " лет" : "—");
    if (res.comparison) html += row("Сравнение с ценой объявления", res.comparison.title);
  }

  html += "<h2>Свод методов</h2><table><tr><th>Метод</th><th>Формула</th><th>Результат</th></tr>";
  for (const m of res.methods) html += "<tr><td>" + m.label + "</td><td>" + m.formula + "</td><td>" + m.value + "</td></tr>";
  html += "</table>";

  html += "<h2>Разбор по формулам</h2>";
  for (const st of res.formulaSteps) html += "<p><b>" + st.title + "</b></p>" + st.lines.map(function (l) { return "<p style='margin-left:10px'>" + l + "</p>"; }).join("");

  if (res.mode === "standard") {
    if (res.upFactors.length) html += "<h2>Что повышает цену</h2><ul>" + res.upFactors.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
    if (res.downFactors.length) html += "<h2>Что снижает цену</h2><ul>" + res.downFactors.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
    if (res.flags.length) html += "<h2>Флаги риска</h2><ul>" + res.flags.map(function (f) { return "<li>" + f.text + "</li>"; }).join("") + "</ul>";
    if (res.advice.length) {
      html += "<h2>План действий</h2><ol>" + res.advice.map(function (ad) {
        return "<li><b>" + ad.title + "</b> — " + ad.detail + (ad.gainHi > 0 ? " (эффект: +" + ad.gainLo + "–" + ad.gainHi + "% к цене, " + ad.time + ")" : " (" + ad.time + ")") + "</li>";
      }).join("") + "</ol>";
      if (res.advicePotential.to > res.advicePotential.from) html += "<p><b>Потенциал после выполнения плана: " + E.fmtMln(res.advicePotential.from) + " — " + E.fmtMln(res.advicePotential.to) + "</b></p>";
    }
    if (res.buyerChecklist.length) html += "<h2>Чек-лист проверки перед сделкой</h2><ul>" + res.buyerChecklist.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
    if (res.negotiation) html += "<h2>Торговый план</h2>" + row("Старт торга", res.negotiation.open) + row("Цель", res.negotiation.target) + row("Предел", res.negotiation.limit) + "<p>" + res.negotiation.note + "</p>";
  }

  if (res.assumptions.length) html += "<h2>Допущения</h2><ul>" + res.assumptions.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
  html += "<div class='rp-disc'>" + E.DISCLAIMER + " Оценка строится на ответах и средних рыночных коэффициентах и не учитывает юридическую проверку, налоги сделки и локальные особенности рынка. Для суда, банка и нотариуса требуется отчёт независимого оценщика.</div>";
  el.innerHTML = html;
}

// ============================================================
// События
// ============================================================
document.addEventListener("click", function (e) {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "home") { stage = "welcome"; render(); return; }
  if (act === "methodology") { stage = "methodology"; render(); return; }
  if (act === "start") {
    a = Object.assign({}, E.emptyAnswers, { scenario: btn.dataset.sc, purpose: btn.dataset.sc === "theirs" ? "buy" : null });
    step = 0; res = null; stage = "wizard"; render(); return;
  }
  if (act === "preset") {
    const p = DEMO_CASES[Number(btn.dataset.i)];
    if (p) { a = Object.assign({}, E.emptyAnswers, p.a); step = 0; res = null; stage = "wizard"; render(); }
    return;
  }
  if (act === "resume") {
    const d = loadJSON(DRAFT_KEY, null);
    if (d && d.a && d.a.industry) { a = Object.assign({}, E.emptyAnswers, d.a); step = d.step || 0; stage = "wizard"; render(); }
    return;
  }
  if (act === "set") {
    let v = btn.dataset.v;
    if (v === "true") v = true; else if (v === "false") v = false;
    a[btn.dataset.k] = v;
    render();
    return;
  }
  if (act === "next") {
    const err = canNext();
    if (err) return;
    if (step < stepsNames().length - 1) { step++; render(); } else finish();
    return;
  }
  if (act === "back") { if (step > 0) { step--; render(); } return; }
  if (act === "to-last") { stage = "wizard"; step = stepsNames().length - 1; render(); return; }
  if (act === "restart") {
    try { localStorage.removeItem(DRAFT_KEY); } catch (err2) {}
    a = Object.assign({}, E.emptyAnswers); step = 0; res = null; stage = "welcome"; render(); return;
  }
  if (act === "print") { window.print(); return; }
  if (act === "hist-open") {
    const h = readHistory()[Number(btn.dataset.i)];
    if (h) { a = Object.assign({}, E.emptyAnswers, h.a); res = E.evaluate(a); stage = "result"; render(); }
    return;
  }
  if (act === "hist-del") {
    const h = readHistory();
    h.splice(Number(btn.dataset.i), 1);
    writeHistory(h);
    render();
    return;
  }
});

document.addEventListener("input", function (e) {
  const t = e.target.closest("input[data-money]");
  if (!t) return;
  const k = t.dataset.money;
  a[k] = parseNum(t.value);
  const hint = document.querySelector("[data-hint='" + k + "']");
  if (hint) hint.textContent = a[k] > 0 ? "≈ " + E.fmtMln(a[k]) : "";
  updateWizError();
});

document.addEventListener("focusout", function (e) {
  const t = e.target.closest("input[data-money]");
  if (!t) return;
  const k = t.dataset.money;
  if (a[k] > 0) t.value = fmtDigits(a[k]);
});

// ============================================================
// Старт
// ============================================================
render();
})();
