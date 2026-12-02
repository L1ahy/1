'use client';

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { fmtMln } from "@/lib/valuation";

export const ACCENT = "#4C8DFF";

export function Q({ title, hint, children, required = true }: {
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

export function OptionList<T extends string | boolean>({ value, options, onChange }: {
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
            key={String(o.v)}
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

export function parseNum(s: string): number {
  const n = Number(s.replace(/[\s\u00A0]/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function MoneyInput({ value, onChange, placeholder, required = false }: {
  value: number; onChange: (n: number) => void; placeholder: string; required?: boolean;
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
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-[#7C93B4]">₽</span>
      {required && value <= 0 && (
        <span className="absolute -bottom-5 left-1 text-[12px] text-[#F87171]">Это поле обязательно для расчёта</span>
      )}
    </div>
  );
}

export function Gauge({ lo, hi, asking }: { lo: number; hi: number; asking?: number }) {
  const max = Math.max(hi * 1.25, (asking ?? 0) * 1.1);
  const left = (lo / max) * 100;
  const width = ((hi - lo) / max) * 100;
  const askPos = asking && asking > 0 ? (asking / max) * 100 : null;
  return (
    <div>
      <div className="relative h-3.5 rounded-full bg-[#0E1830] border border-[#1E2D47]">
        <div
          className="absolute top-0 h-full rounded-full bg-[#4C8DFF]"
          style={{ left: `${left}%`, width: `${Math.max(width, 4)}%` }}
        />
        {askPos !== null && (
          <div
            className="absolute -top-1.5 h-6 w-[3px] rounded bg-[#FACC15]"
            style={{ left: `${Math.min(askPos, 99)}%` }}
            title="Цена из объявления"
          />
        )}
      </div>
      <div className="mt-1.5 flex justify-between text-[12px] text-[#7C93B4]">
        <span>0</span>
        <span>{fmtMln(max / 2)}</span>
        <span>{fmtMln(max)}</span>
      </div>
      {askPos !== null && (
        <p className="mt-1 text-[12px] text-[#FACC15]">Жёлтая метка — цена из объявления</p>
      )}
    </div>
  );
}
