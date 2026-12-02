'use client';

import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Landmark, LineChart, Percent, Scale } from "lucide-react";
import { INDUSTRIES } from "@/lib/valuation";

const CARD = "bg-[#111D31] border-[#1E2D47]";
const ACCENT = "#4C8DFF";

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className={`rounded-2xl border ${CARD} p-5`}>
      <h2 className="flex items-center gap-2.5 text-[17px] font-semibold text-slate-100">
        {icon}
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-[#24344F] bg-[#0B1424] px-4 py-3 font-mono text-[13px] leading-relaxed text-[#9CC4FF]">
      {children}
    </p>
  );
}

const ADJUSTMENTS: Array<{ group: string; rows: Array<[string, string, string]> }> = [
  {
    group: "Зависимость от владельца",
    rows: [
      ["Есть управляющий и команда", "×1,00", "Бизнес работает без личного участия владельца"],
      ["Средняя: ключевые отношения веду я", "×0,85", "Покупатель боится ухода клиентов за владельцем"],
      ["Полная: без владельца остановится", "×0,65–0,80", "Самый большой дисконт в методике"],
    ],
  },
  {
    group: "Сезонность и ровность дохода",
    rows: [
      ["Работает ровно весь год", "×1,00", "Стабильный денежный поток ценится выше"],
      ["Слабая сезонность", "×0,90–0,95", "В низкие месяцы всё равно в плюсе"],
      ["Сильная сезонность", "×0,80–0,90", "Полсезона кормит, полсезона выживает"],
      ["Месяцы в убыток", "×0,90", "Кассовые разрывы — риск для нового владельца"],
    ],
  },
  {
    group: "Тренд выручки",
    rows: [
      ["Растёт заметно (10%+ в год)", "×1,10–1,25", "Премия за будущее: покупатель платит за тренд"],
      ["Держится на одном уровне", "×1,00", "База расчёта"],
      ["Понемногу падает", "×0,70–0,85", "Покупатель закладывает дальнейшее снижение"],
      ["Падает сильно", "×0,65–0,75", "Плюс красный флаг: сначала причина, потом цена"],
    ],
  },
  {
    group: "Концентрация и аренда",
    rows: [
      ["Зависимость от одного источника (компенсируемая)", "×0,85–0,95", "Клиент, поставщик, площадка, бренд > 30–40% оборота"],
      ["Критическая зависимость", "×0,75–0,90", "При потере источника бизнес просядет"],
      ["Аренда до года", "×0,85–0,90", "Место не гарантировано"],
      ["Аренда 3+ года", "×1,00", "Ставка и срок зафиксированы"],
      ["Собственное помещение", "×1,00 + стоимость", "Помещение добавляется в активы"],
    ],
  },
  {
    group: "Прочее",
    rows: [
      ["Зарплата владельца не выделена", "×0,80", "Часть прибыли — это труд владельца, он не продаётся"],
      ["Бизнесу меньше года", "×0,85–0,95", "Нет проверенной истории"],
      ["Репутация и постоянные клиенты", "×1,05–1,10", "Премия за готовую клиентскую базу"],
      ["Прибыль без документов (чужое объявление)", "−30% к прибыли", "Дисконт за слова вместо цифр"],
      ["Пределы методики", "×0,42 / ×2,2", "Суммарный дисконт не ниже, суммарная премия не выше"],
    ],
  },
];

export function MethodologyView({ onBack }: { onBack: () => void }) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <Button
        variant="outline"
        onClick={onBack}
        className="h-10 rounded-xl border-[#24344F] bg-[#111D31] text-slate-100 hover:bg-[#16233B] hover:text-slate-100"
      >
        <ArrowLeft className="h-4 w-4" /> На главную
      </Button>

      <h1 className="mt-6 text-3xl sm:text-4xl font-bold tracking-tight">
        Методика <span style={{ color: ACCENT }}>без тумана</span>
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-[#9FB2CE]">
        Все формулы системы — на одной странице. Никаких «чёрных ящиков»: по этим же формулам
        считается ваш результат, и каждая цифра в отчёте ссылается на этот раздел.
      </p>

      <div className="mt-8 grid gap-5">
        <Section title="Почему диапазон, а не точное число" icon={<BookOpen className="h-4.5 w-4.5" style={{ color: ACCENT }} />}>
          <p className="text-[13.5px] leading-relaxed text-[#9FB2CE]">
            Цена малого бизнеса — не факт, а переговорная позиция. Один и тот же бизнес один покупатель
            оценит дорого (растёт, всё налажено), другой — дёшево (боится рисков). Поэтому система всегда
            даёт границы «от и до»: нижняя — цена осторожного покупателя, верхняя — цена удачной сделки.
            Точное число внутри диапазона решает торг и подтверждение документов, а не формула.
          </p>
        </Section>

        <Section title="Метод 1. Мультипликаторный — основной" icon={<Percent className="h-4.5 w-4.5" style={{ color: ACCENT }} />}>
          <Formula>
            V = P × M × K + Активы − Долги
          </Formula>
          <ul className="mt-3 grid gap-2 text-[13.5px] leading-relaxed text-[#9FB2CE]">
            <li><b className="text-slate-100">P</b> — нормализованная годовая прибыль: подтверждённая берётся как есть, заявленная без документов дисконтируется на 30%, при отсутствии цифр прибыль оценивается по выручке и маржинальности отрасли;</li>
            <li><b className="text-slate-100">M</b> — отраслевой множитель: сколько годовых прибылей платят за готовое дело в этой отрасли (таблица ниже);</li>
            <li><b className="text-slate-100">K</b> — произведение корректировок на риски (таблица ниже);</li>
            <li><b className="text-slate-100">Активы − Долги</b> — имущество входит в цену рубль в рубль, обязательства вычитаются. Нижняя граница никогда не опускается ниже активов за вычетом долгов.</li>
          </ul>
          <h3 className="mt-5 text-[14px] font-semibold text-slate-100">Отраслевые параметры</h3>
          <div className="mt-2 overflow-hidden rounded-xl border border-[#24344F]">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="bg-[#0E1830] text-left text-[11.5px] text-[#7C93B4]">
                  <th className="px-3 py-2.5 font-medium">Отрасль</th>
                  <th className="px-3 py-2.5 font-medium">Множитель M</th>
                  <th className="px-3 py-2.5 font-medium">Маржа</th>
                  <th className="px-3 py-2.5 font-medium">Окупаемость</th>
                </tr>
              </thead>
              <tbody>
                {INDUSTRIES.map((i) => (
                  <tr key={i.id} className="border-t border-[#1E2D47]">
                    <td className="px-3 py-2.5 text-slate-200">{i.label}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#9CC4FF]">{i.multLo.toFixed(1).replace(".", ",")}–{i.multHi.toFixed(1).replace(".", ",")}</td>
                    <td className="px-3 py-2.5 text-[#9FB2CE]">{i.marginLabel}</td>
                    <td className="px-3 py-2.5 text-[#9FB2CE]">{i.payback[0].toFixed(1).replace(".", ",")}–{i.payback[1].toFixed(1).replace(".", ",")} лет</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-[#56698A]">
            Множители — консервативные ориентиры рынка малого бизнеса РФ: покупатели платят 1,5–3 годовые прибыли,
            а не «мультяшные» 5–10, которые встречаются в корпоративных сделках.
          </p>
        </Section>

        <Section title="Метод 2. Дисконтирование потоков (DCF) — проверка сверху" icon={<LineChart className="h-4.5 w-4.5" style={{ color: ACCENT }} />}>
          <Formula>
            V_DCF = Σ CFₜ ÷ (1+r)ᵗ + TV ÷ (1+r)⁵, где TV = CF₅ × выходной множитель
          </Formula>
          <ul className="mt-3 grid gap-2 text-[13.5px] leading-relaxed text-[#9FB2CE]">
            <li><b className="text-slate-100">CFₜ</b> — денежный поток года t: стартует от прибыли и растёт/падает по тренду из ответов (рост +8%, стагнация +3%, падение −6…−12% в год, с затуханием к 0);</li>
            <li><b className="text-slate-100">r</b> — ставка дисконтирования 25–35%: базовые 25% плюс надбавки за полную зависимость от владельца (+3%), критическую концентрацию (+3%), сильное падение (+2%), неподтверждённые цифры (+2%), возраст до года (+2%). Для малого бизнеса это честная требуемая доходность — риск здесь несравнимо выше банковского депозита;</li>
            <li><b className="text-slate-100">TV</b> — терминальная стоимость: через 5 лет дело оценивается консервативно, по нижнему множителю отрасли.</li>
          </ul>
          <p className="mt-3 text-[12.5px] leading-relaxed text-[#56698A]">
            Если DCF выше мультипликаторного диапазона — у дела запас прочности. Если ниже — потоки слабые,
            и цена держится только на активах и репутации.
          </p>
        </Section>

        <Section title="Метод 3. Чистые активы — ликвидационная планка" icon={<Scale className="h-4.5 w-4.5" style={{ color: ACCENT }} />}>
          <Formula>
            V_ликв = Активы × 0,85 − Долги
          </Formula>
          <p className="mt-3 text-[13.5px] leading-relaxed text-[#9FB2CE]">
            Сколько выручено, если не продавать бизнес, а просто распродать имущество и закрыться.
            Коэффициент 0,85 — уценка за срочность: оборудование б/у редко продаётся по балансовой цене.
            Ниже этой планки цена бизнеса опускаться не может — тогда честнее закрыться, чем продавать.
          </p>
        </Section>

        <Section title="Метод 4. Окупаемость — стресс-тест цены" icon={<Landmark className="h-4.5 w-4.5" style={{ color: ACCENT }} />}>
          <Formula>
            Срок окупаемости = Цена ÷ Прибыль за год
          </Formula>
          <p className="mt-3 text-[13.5px] leading-relaxed text-[#9FB2CE]">
            Простой вопрос: за сколько лет покупатель вернёт деньги? Норма для малого бизнеса —
            1,5–3 года (см. таблицу отраслей). Если верхняя граница расчёта окупается заметно дольше
            нормы отрасли — такую цену рынок не примет без сильных аргументов: подтверждённой прибыли,
            длинного арендного договора, уникальных активов.
          </p>
        </Section>

        <Section title="Индекс привлекательности A–D" icon={<BookOpen className="h-4.5 w-4.5" style={{ color: ACCENT }} />}>
          <p className="text-[13.5px] leading-relaxed text-[#9FB2CE]">
            Скоринг 0–100 складывается из 13 факторов: качество прибыли, тренд, зависимости, аренда,
            возраст, репутация, команда, активы и окупаемость. Базовая линия — 40 баллов, факторы
            двигают её вверх и вниз.
          </p>
          <div className="mt-3 grid gap-2 text-[13px]">
            <p><b style={{ color: "#4ADE80" }}>A · от 82</b> — ликвидный актив: торгуйтесь от верхней границы</p>
            <p><b style={{ color: "#4C8DFF" }}>B · от 62</b> — здоровый бизнес: продаётся с нормальной подготовкой</p>
            <p><b style={{ color: "#FACC15" }}>C · от 42</b> — системные риски: сначала план действий, потом рынок</p>
            <p><b style={{ color: "#F87171" }}>D · ниже 42</b> — высокий риск: цена уйдёт вниз заметно</p>
          </div>
        </Section>

        <Section title="Корректировки: полная таблица" icon={<Scale className="h-4.5 w-4.5" style={{ color: ACCENT }} />}>
          <div className="grid gap-5">
            {ADJUSTMENTS.map((g) => (
              <div key={g.group}>
                <h3 className="text-[13.5px] font-semibold text-[#9CC4FF]">{g.group}</h3>
                <div className="mt-2 overflow-hidden rounded-xl border border-[#24344F]">
                  <table className="w-full text-[12.5px]">
                    <tbody>
                      {g.rows.map(([name, k, why], idx) => (
                        <tr key={idx} className="border-t border-[#1E2D47]">
                          <td className="px-3 py-2.5 text-slate-200">{name}</td>
                          <td className="px-3 py-2.5 whitespace-nowrap font-semibold text-[#9CC4FF]">{k}</td>
                          <td className="px-3 py-2.5 text-[#7C93B4]">{why}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Обратная задача — проверка объявления без цифр" icon={<Percent className="h-4.5 w-4.5" style={{ color: ACCENT }} />}>
          <Formula>
            P_min = Цена ÷ (M × премия за рост)
          </Formula>
          <p className="mt-3 text-[13.5px] leading-relaxed text-[#9FB2CE]">
            Когда продавец не показывает прибыль, задача переворачивается: не «сколько стоит бизнес»,
            а «какая прибыль оправдывает цену». Система делит цену из объявления на отраслевые множители
            и выдаёт порог честности. Премия за рост +15% применяется, если продавец заявляет рост выручки.
            Реальная прибыль из выписки ниже порога — торг или отказ, выше — можно обсуждать сделку.
          </p>
        </Section>

        <Section title="Ограничения — то, что важно знать" icon={<Scale className="h-4.5 w-4.5" style={{ color: ACCENT }} />}>
          <ul className="grid gap-2 text-[13px] leading-relaxed text-[#9FB2CE]">
            <li>— Методика настроена на малый бизнес РФ с годовой прибылью примерно до 30 млн ₽; для крупных компаний применяются другие стандарты;</li>
            <li>— Множители и маржа — усреднённые ориентиры; конкретная сделка зависит от региона, конкурентов и переговоров;</li>
            <li>— Система не проверяет документы: она считает по ответам. Подтверждение цифр выпиской за 12 месяцев — обязательный шаг перед любой сделкой;</li>
            <li>— Результат не является отчётом об оценке по 135-ФЗ: для суда, нотариуса или банка по требованию нужен оценщик с лицензией;</li>
            <li>— Налоги сделки (НДФЛ с продажи бизнеса, УСН) в расчёт не входят — это отдельная консультация бухгалтера.</li>
          </ul>
        </Section>
      </div>

      <p className="mt-8 text-center text-[12.5px] text-[#56698A]">
        Методика проверена на 10 реальных кейсах: кофейня, автосервис, онлайн-школа, грузоперевозки и другие
      </p>
    </div>
  );
}
