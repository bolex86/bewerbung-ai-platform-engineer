#!/usr/bin/env python3
"""
BOLEX Token-Messinstrument
==========================

Liest die Claude-Code-Transkripte dieses Projekts (Ground-Truth-`usage` je Nachricht)
und rechnet aus, **wann** und **wieviele** Tokens ein Auftrag verbraucht — aufgeschlüsselt
nach Haupt-Session und **je gespawntem Agenten** (Orchestrator/Spezialist).

Kein Schätzen: die Zahlen stammen direkt aus dem `message.usage` jeder Assistant-Antwort,
das Claude Code selbst mitschreibt.

Transkript-Layout (Windows, dieses Projekt):
  ~/.claude/projects/D--git-ClaudeProjects-BOLEX/
    <session>.jsonl                       ← Haupt-Session (CEO / oberste Loop)
    <session>/subagents/agent-<id>.jsonl  ← je gespawnter (Sub-)Agent

Metriken je Nachricht:
  input              = frische Eingabe-Tokens (nicht gecacht)
  output             = generierte Tokens
  cache_creation     = in den Prompt-Cache geschrieben (teurer Input, ~1.25x)
  cache_read         = aus dem Prompt-Cache gelesen (billiger Input, ~0.1x)
  web_search/fetch   = server_tool_use-Aufrufe (kosten extra)

Der **Auto-Load-Fußabdruck** eines Spawns = `cache_creation` seiner ERSTEN Antwort
(≈ System-Prompt + CLAUDE.md + Rollen-Datei + Task, frisch in den Kontext geladen).

Benutzung (PowerShell/Bash, aus dem Repo-Root):
  python .claude/tools/token-report.py                 # neueste Session
  python .claude/tools/token-report.py --list          # alle Sessions auflisten
  python .claude/tools/token-report.py --session <uuid>
  python .claude/tools/token-report.py --since 2026-08-15T00:00:00
  python .claude/tools/token-report.py --csv report.csv # Zeitachse zusätzlich als CSV
"""
import argparse
import csv
import glob
import json
import os
import re
import sys
from collections import defaultdict

# Windows-Konsole (cp1252) kann Unicode wie ≈ / — nicht drucken → UTF-8 erzwingen.
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

# HINWEIS: Auf Benedikts Rechner ist kein Python installiert — lauffähig ist der
# Node-Port `token-report.mjs` (gleiche Logik). Diese Datei bleibt als Referenz.
# Claude Code kodiert den cwd, indem jedes Nicht-Alphanumerische zu '-' wird.
PROJECT_DIR = os.path.join(
    os.path.expanduser("~/.claude/projects"),
    re.sub(r"[^A-Za-z0-9]", "-", os.getcwd()),
)

# Näherungs-Gewichte, um verschiedene Token-Arten auf eine vergleichbare
# "billed-equivalent"-Zahl zu bringen (Anthropic-Cache-Preislogik).
W_INPUT = 1.0
W_OUTPUT = 1.0          # Output separat teurer; hier nur zum Sichtbarmachen gewichtet 1:1
W_CACHE_CREATE = 1.25
W_CACHE_READ = 0.10

ROLE_RE = re.compile(r"agents[/\\]([A-Za-z0-9_-]+)\.md")


def _text_of(msg):
    """Extrahiert reinen Text aus einem message.content (str oder Liste von Blöcken)."""
    c = msg.get("content")
    if isinstance(c, str):
        return c
    if isinstance(c, list):
        out = []
        for b in c:
            if isinstance(b, dict) and b.get("type") == "text":
                out.append(b.get("text", ""))
            elif isinstance(b, str):
                out.append(b)
        return "\n".join(out)
    return ""


def parse_file(path):
    """Liefert (rows, role). rows = Liste von Nachrichten-Usage-Dicts."""
    rows = []
    role = None
    attribution = None
    first_user_prompt = None
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                o = json.loads(line)
            except json.JSONDecodeError:
                continue
            if attribution is None and o.get("attributionAgent"):
                attribution = o["attributionAgent"]
            msg = o.get("message") or {}
            if o.get("type") == "user" and first_user_prompt is None:
                t = _text_of(msg) if isinstance(msg, dict) else ""
                if t:
                    first_user_prompt = t
            if not isinstance(msg, dict):
                continue
            usage = msg.get("usage")
            if not usage:
                continue
            stu = usage.get("server_tool_use") or {}
            rows.append({
                "timestamp": o.get("timestamp"),
                "model": msg.get("model"),
                "input": usage.get("input_tokens", 0) or 0,
                "output": usage.get("output_tokens", 0) or 0,
                "cache_create": usage.get("cache_creation_input_tokens", 0) or 0,
                "cache_read": usage.get("cache_read_input_tokens", 0) or 0,
                "web_search": stu.get("web_search_requests", 0) or 0,
                "web_fetch": stu.get("web_fetch_requests", 0) or 0,
            })
    # Rolle bestimmen: BOLEX-Spawns fahren immer im `general-purpose`-Vehikel, aber der
    # Spawn-Prompt nennt die echte Rolle ("lies .../agents/<name>.md"). Diese hat Vorrang;
    # sonst attributionAgent (Vehikel), sonst agentId aus dem Dateinamen.
    if first_user_prompt:
        m = ROLE_RE.search(first_user_prompt)
        if m:
            role = m.group(1)
    if role is None and attribution:
        role = attribution
    return rows, role


def totals(rows):
    t = defaultdict(int)
    for r in rows:
        for k in ("input", "output", "cache_create", "cache_read", "web_search", "web_fetch"):
            t[k] += r[k]
    t["messages"] = len(rows)
    t["billed_equiv"] = round(
        t["input"] * W_INPUT + t["output"] * W_OUTPUT
        + t["cache_create"] * W_CACHE_CREATE + t["cache_read"] * W_CACHE_READ
    )
    return t


def fmt(n):
    return f"{n:,}".replace(",", "'")


def collect_session(session_path):
    """Sammelt Haupt-Session + alle Subagenten-Dateien darunter."""
    sid = os.path.basename(session_path)[:-6]
    units = []  # (label, role, path, rows)
    main_rows, _ = parse_file(session_path)
    units.append(("HAUPT-SESSION (oberste Loop)", "main", session_path, main_rows))
    subdir = os.path.join(os.path.dirname(session_path), sid, "subagents")
    for sub in sorted(glob.glob(os.path.join(subdir, "**", "agent-*.jsonl"), recursive=True)):
        rows, role = parse_file(sub)
        aid = os.path.basename(sub)[len("agent-"):-len(".jsonl")]
        label = role or f"agent:{aid[:10]}"
        units.append((label, role or aid, sub, rows))
    return sid, units


def print_report(session_path, csv_path=None):
    sid, units = collect_session(session_path)
    print(f"\n# BOLEX Token-Report — Session {sid}")
    print(f"Datei: {session_path}")

    grand = defaultdict(int)
    per_unit = []
    all_rows = []
    for label, role, path, rows in units:
        t = totals(rows)
        per_unit.append((label, t, rows))
        for k, v in t.items():
            grand[k] += v
        first_create = rows[0]["cache_create"] if rows else 0
        for r in rows:
            all_rows.append({"actor": label, **r})

    # --- Übersicht je Einheit (Agent) ---
    print("\n## Verbrauch je Einheit (Agent)")
    print("| Einheit | Modell | Nachr. | Input | Output | Cache-Create | Cache-Read | Web | Auto-Load* | Billed-Äq. |")
    print("|---|---|--:|--:|--:|--:|--:|--:|--:|--:|")
    for label, t, rows in per_unit:
        model = rows[0]["model"] if rows else "-"
        model_short = (model or "-").replace("claude-", "").replace("-20251001", "")
        auto_load = rows[0]["cache_create"] if rows else 0
        web = t["web_search"] + t["web_fetch"]
        print(f"| {label} | {model_short} | {t['messages']} | {fmt(t['input'])} | "
              f"{fmt(t['output'])} | {fmt(t['cache_create'])} | {fmt(t['cache_read'])} | "
              f"{web} | {fmt(auto_load)} | {fmt(t['billed_equiv'])} |")

    print("\n*Auto-Load = `cache_creation` der ERSTEN Antwort dieses Spawns "
          "(≈ frisch geladener Kontext: System-Prompt + CLAUDE.md + Rollen-Datei + Task).")

    # --- Gesamt ---
    n_agents = len([u for u in units if u[1] != "main"])
    print("\n## Gesamt (ganzer Auftrag)")
    print(f"- Gespawnte (Sub-)Agenten: **{n_agents}**")
    print(f"- Nachrichten gesamt:      **{grand['messages']}**")
    print(f"- Input (frisch):          **{fmt(grand['input'])}**")
    print(f"- Output:                  **{fmt(grand['output'])}**")
    print(f"- Cache-Create (teuer):    **{fmt(grand['cache_create'])}**")
    print(f"- Cache-Read (billig):     **{fmt(grand['cache_read'])}**")
    print(f"- Web (search+fetch):      **{grand['web_search'] + grand['web_fetch']}**")
    print(f"- **Billed-Äquivalent:     ~{fmt(grand['billed_equiv'])} Tokens**")
    total_raw = grand['input'] + grand['output'] + grand['cache_create'] + grand['cache_read']
    print(f"- Roh-Tokens (Summe aller Arten): {fmt(total_raw)}")

    # --- Zeitachse (wann) ---
    all_rows.sort(key=lambda r: r["timestamp"] or "")
    if all_rows:
        print(f"\n## Zeitachse (wann) — erste/letzte Aktivität")
        print(f"- Start: {all_rows[0]['timestamp']}")
        print(f"- Ende:  {all_rows[-1]['timestamp']}")

    if csv_path:
        with open(csv_path, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(["timestamp", "actor", "model", "input", "output",
                        "cache_create", "cache_read", "web_search", "web_fetch"])
            for r in all_rows:
                w.writerow([r["timestamp"], r["actor"], r["model"], r["input"],
                            r["output"], r["cache_create"], r["cache_read"],
                            r["web_search"], r["web_fetch"]])
        print(f"\nZeitachse als CSV geschrieben: {csv_path}")


def list_sessions():
    files = glob.glob(os.path.join(PROJECT_DIR, "*.jsonl"))
    files.sort(key=os.path.getmtime, reverse=True)
    print("Sessions (neueste zuerst):")
    for p in files:
        sid = os.path.basename(p)[:-6]
        subdir = os.path.join(PROJECT_DIR, sid, "subagents")
        n_sub = len(glob.glob(os.path.join(subdir, "agent-*.jsonl"))) if os.path.isdir(subdir) else 0
        mtime = os.path.getmtime(p)
        import datetime
        ts = datetime.datetime.fromtimestamp(mtime).strftime("%Y-%m-%d %H:%M")
        print(f"  {sid}  [{ts}]  Subagenten: {n_sub}")


def main():
    ap = argparse.ArgumentParser(description="BOLEX Token-Messinstrument")
    ap.add_argument("--session", help="Session-UUID (Default: neueste)")
    ap.add_argument("--list", action="store_true", help="Alle Sessions auflisten")
    ap.add_argument("--since", help="Nur Sessions ab diesem ISO-Zeitstempel (mtime)")
    ap.add_argument("--csv", help="Zeitachse zusätzlich als CSV schreiben")
    args = ap.parse_args()

    if not os.path.isdir(PROJECT_DIR):
        print(f"Projekt-Transkript-Ordner nicht gefunden: {PROJECT_DIR}", file=sys.stderr)
        sys.exit(1)

    if args.list:
        list_sessions()
        return

    if args.session:
        path = os.path.join(PROJECT_DIR, f"{args.session}.jsonl")
        if not os.path.isfile(path):
            print(f"Session nicht gefunden: {path}", file=sys.stderr)
            sys.exit(1)
    else:
        files = glob.glob(os.path.join(PROJECT_DIR, "*.jsonl"))
        if args.since:
            import datetime
            cutoff = datetime.datetime.fromisoformat(args.since).timestamp()
            files = [f for f in files if os.path.getmtime(f) >= cutoff]
        if not files:
            print("Keine passende Session gefunden.", file=sys.stderr)
            sys.exit(1)
        path = max(files, key=os.path.getmtime)

    print_report(path, csv_path=args.csv)


if __name__ == "__main__":
    main()
