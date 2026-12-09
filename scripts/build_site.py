# -*- coding: utf-8 -*-
"""Сборка download/index.html: head + body с внедрённым движком и приложением."""
import re, sys, pathlib

ROOT = pathlib.Path("/home/z/my-project")
PARTS = ROOT / "scripts" / "site_parts"
OUT = ROOT / "download" / "index.html"

head = (PARTS / "head.html").read_text(encoding="utf-8")
body = (PARTS / "body.html").read_text(encoding="utf-8")
engine = (ROOT / "scripts" / "engine.iife.js").read_text(encoding="utf-8").strip()
app = (PARTS / "app.js").read_text(encoding="utf-8").strip()

# Защита: внутри <script> недопустима закрывающая последовательность
for name, js in (("engine", engine), ("app", app)):
    if re.search(r"</script", js, re.I):
        sys.exit(f"ОШИБКА: '</script' найден в {name}; требуется экранирование")

html = body.replace("/*__ENGINE__*/", engine).replace("/*__APP__*/", app)
html = head + html

for marker in ("/*__ENGINE__*/", "/*__APP__*/"):
    if marker in html:
        sys.exit(f"ОШИБКА: маркер {marker} не заменён")

OUT.write_text(html, encoding="utf-8")
size = OUT.stat().st_size
print(f"OK: {OUT} ({size/1024:.1f} КБ)")
print(f"строк: {html.count(chr(10))}")
# базовые проверки наличия ключевых блоков
checks = ["window.ENGINE", "Оцени", "render()", "135-ФЗ", "data-act='start'", "buildReportSheet"]
for c in checks:
    print(f"  {'OK' if c in html else 'НЕТ'}: {c}")
