// Точка сборки движка в браузерный бандл: экспортирует весь модуль в globalThis.ENGINE
import * as V from "../src/lib/valuation";
(globalThis as Record<string, unknown>).ENGINE = V;
