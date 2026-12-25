#!/usr/bin/env python3
"""Static, PWA, DOM-contract, Bilingual i18n, and HTTP Smoke Audit for EVE Matcha Master."""

from __future__ import annotations

import functools
import http.server
import json
import os
import re
import socketserver
import subprocess
import sys
import threading
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JSC_BIN = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"
THAI_RE = re.compile(r"[\u0E01-\u0E3A\u0E40-\u0E5B]")

CLASSIC_JS_FILES = [
    "src/engine.js",
    "src/i18n.js",
    "src/storage.js",
    "src/app.js",
    "sw.js",
    "matcha.test.js",
]

ESM_JS_FILES = [
    "api/sync.js",
    "api/photos.js",
]

HTTP_SMOKE_PATHS = [
    "/",
    "/index.html",
    "/styles.css",
    "/src/engine.js",
    "/src/i18n.js",
    "/src/storage.js",
    "/src/app.js",
    "/sw.js",
    "/manifest.json",
]


def run_jsc_expr(js_code: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [JSC_BIN, "-e", js_code],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        check=False,
    )


def audit_js_syntax() -> list[str]:
    failures: list[str] = []
    # Check classic scripts via new Function(readFile(path))
    classic_json = json.dumps(CLASSIC_JS_FILES)
    esm_json = json.dumps(ESM_JS_FILES)
    script = f"""
    const classics = {classic_json};
    const esms = {esm_json};
    let errs = [];
    for (const f of classics) {{
      try {{
        const src = readFile(f);
        new Function(src);
      }} catch (e) {{
        errs.push(f + ': ' + (e && e.message ? e.message : String(e)));
      }}
    }}
    for (const f of esms) {{
      try {{
        const raw = readFile(f);
        const stripped = raw
          .replace(/^\\s*import\\s+[\\s\\S]*?from\\s+['"][^'"]+['"];\\s*$/gm, '')
          .replace(/export\\s+async\\s+function\\s+/g, 'async function ')
          .replace(/export\\s+function\\s+/g, 'function ')
          .replace(/export\\s+const\\s+/g, 'const ');
        new Function(stripped);
      }} catch (e) {{
        errs.push(f + ': ' + (e && e.message ? e.message : String(e)));
      }}
    }}
    if (errs.length) {{
      print(JSON.stringify(errs));
      quit(1);
    }}
    print('OK');
    """
    res = run_jsc_expr(script)
    if res.returncode != 0:
        failures.append(f"JS syntax check failed: {res.stdout.strip()} {res.stderr.strip()}")
    return failures


def audit_pwa_assets() -> list[str]:
    failures: list[str] = []
    sw_text = (ROOT / "sw.js").read_text(encoding="utf-8")
    m = re.search(r"CORE_ASSETS\s*=\s*\[([\s\S]*?)\]", sw_text)
    if not m:
        failures.append("Could not locate CORE_ASSETS array in sw.js")
        return failures

    core_assets = re.findall(r"['\"]([^'\"]+)['\"]", m.group(1))
    if not core_assets:
        failures.append("CORE_ASSETS in sw.js is empty")

    for asset in core_assets:
        rel = "index.html" if asset == "/" else asset.lstrip("/")
        target = ROOT / rel
        if not target.is_file():
            failures.append(f"Missing sw.js CORE_ASSET on disk: {asset} ({target})")

    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    icons = manifest.get("icons", [])
    if not icons:
        failures.append("manifest.json has no icons entries")
    for icon in icons:
        src = str(icon.get("src", ""))
        rel = src.lstrip("/")
        if not rel or not (ROOT / rel).is_file():
            failures.append(f"Missing manifest.json icon on disk: {src}")

    return failures


def audit_dom_ids() -> list[str]:
    failures: list[str] = []
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    app_js = (ROOT / "src/app.js").read_text(encoding="utf-8")

    html_ids = set(re.findall(r"""\bid=["']([^"']+)["']""", html))
    app_ids = sorted(set(re.findall(r"""getElementById\(\s*["']([^"']+)["']\s*\)""", app_js)))

    missing = [elem_id for elem_id in app_ids if elem_id not in html_ids]
    if missing:
        failures.append(f"IDs referenced in src/app.js missing in index.html: {missing}")
    return failures


class HtmlThaiExtractor(HTMLParser):
    SKIP_TAGS = {"script", "style", "code", "pre", "canvas"}

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.skip_depth = 0
        self.items: list[tuple[str, str]] = []
        self._buf: list[str] = []

    def _flush_text(self) -> None:
        if self._buf:
            txt = "".join(self._buf).strip()
            self._buf.clear()
            if txt and THAI_RE.search(txt):
                self.items.append(("text", txt))

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._flush_text()
        t = tag.lower()
        if t in self.SKIP_TAGS:
            self.skip_depth += 1
        for k, v in attrs:
            if k in ("placeholder", "title") and v and THAI_RE.search(v):
                self.items.append((k, v.strip()))

    def handle_endtag(self, tag: str) -> None:
        self._flush_text()
        if tag.lower() in self.SKIP_TAGS and self.skip_depth > 0:
            self.skip_depth -= 1

    def handle_data(self, data: str) -> None:
        if self.skip_depth == 0:
            self._buf.append(data)


def audit_i18n_html() -> list[str]:
    failures: list[str] = []
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    parser = HtmlThaiExtractor()
    parser.feed(html)
    parser.close()

    # Deduplicate while preserving order; allow intentional Thai language button
    allowed = {"🇹🇭 ภาษาไทย"}
    unique_items: list[tuple[str, str]] = []
    seen = set()
    for kind, text in parser.items:
        if text in allowed:
            continue
        key = (kind, text)
        if key not in seen:
            seen.add(key)
            unique_items.append(key)

    payload_json = json.dumps([text for _, text in unique_items], ensure_ascii=False)
    js_check = f"""
    load('src/i18n.js');
    const texts = {payload_json};
    const thaiRe = /[\\u0E01-\\u0E3A\\u0E40-\\u0E5B]/;
    const leaks = [];
    for (let i = 0; i < texts.length; i++) {{
      const src = texts[i];
      const tr = globalThis.EVE_MATCHA_I18N.translateText(src, 'en');
      if (thaiRe.test(tr)) {{
        leaks.push({{ src, tr }});
      }}
    }}
    print(JSON.stringify(leaks));
    """
    res = run_jsc_expr(js_check)
    if res.returncode != 0:
        failures.append(f"i18n jsc execution failed: {res.stderr.strip()}")
        return failures

    leaks = json.loads(res.stdout.strip() or "[]")
    if leaks:
        sample = "; ".join(f"{x['src']} -> {x['tr']}" for x in leaks[:10])
        failures.append(f"{len(leaks)} untranslated Thai string(s) in index.html: {sample}")
    return failures


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:
        pass


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def audit_http_smoke() -> list[str]:
    failures: list[str] = []
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    with ReusableTCPServer(("127.0.0.1", 0), handler) as httpd:
        port = httpd.server_address[1]
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        try:
            for path in HTTP_SMOKE_PATHS:
                url = f"http://127.0.0.1:{port}{path}"
                try:
                    with urllib.request.urlopen(url, timeout=5) as resp:
                        body = resp.read()
                        if resp.status != 200 or len(body) == 0:
                            failures.append(f"HTTP smoke failed for {path}: status={resp.status}, bytes={len(body)}")
                except Exception as exc:
                    failures.append(f"HTTP smoke error for {path}: {exc}")
        finally:
            httpd.shutdown()
    return failures


def main() -> int:
    checks = [
        ("JS Syntax (JSC classic + stripped ESM)", audit_js_syntax),
        ("PWA Assets (sw.js CORE_ASSETS + manifest.json icons)", audit_pwa_assets),
        ("DOM ID Contract (app.js getElementById -> index.html)", audit_dom_ids),
        ("Bilingual i18n Audit (index.html TH -> EN)", audit_i18n_html),
        ("Local HTTP Smoke Server (ephemeral port)", audit_http_smoke),
    ]

    all_failures: list[str] = []
    print("\n🔍 Running EVE Matcha Master Static & PWA Audit\n")
    for label, fn in checks:
        errs = fn()
        if errs:
            print(f"  ❌ FAIL: {label}")
            for err in errs:
                print(f"      - {err}")
            all_failures.extend(errs)
        else:
            print(f"  ✅ PASS: {label}")

    print(f"\n📊 Audit Summary: {len(checks)} checks executed, {len(all_failures)} issue(s)\n")
    return 1 if all_failures else 0


if __name__ == "__main__":
    sys.exit(main())
