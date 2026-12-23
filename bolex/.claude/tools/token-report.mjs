#!/usr/bin/env node
/**
 * BOLEX Token-Messinstrument (Node-Port von token-report.py)
 * =========================================================
 *
 * Auf diesem Rechner ist kein Python installiert — deshalb ist diese .mjs-Fassung
 * die lauffähige Variante. Logik identisch zur .py: liest die Claude-Code-Transkripte
 * dieses Projekts (Ground-Truth-`usage` je Nachricht) und rechnet aus, **wann** und
 * **wieviele** Tokens ein Auftrag verbraucht — aufgeschlüsselt nach Haupt-Session und
 * **je gespawntem Agenten** (Orchestrator/Spezialist).
 *
 * Transkript-Layout:
 *   ~/.claude/projects/<cwd-slug>/
 *     <session>.jsonl                       ← Haupt-Session (CEO / oberste Loop)
 *     <session>/subagents/agent-<id>.jsonl  ← je gespawnter (Sub-)Agent
 *
 * Der **Auto-Load-Fußabdruck** eines Spawns = `cache_creation` seiner ERSTEN Antwort
 * (≈ System-Prompt + CLAUDE.md + Rollen-Datei + Task, frisch in den Kontext geladen).
 *
 * WICHTIG — Deduplizierung (Fix 2026-08-22): Claude Code loggt EINE Assistant-Nachricht mit
 * mehreren Content-Blöcken (Thinking + parallele Tool-Calls) als MEHRERE JSONL-Zeilen, und
 * jede dieser Zeilen trägt die **volle** `usage` der Nachricht. Wer je Zeile summiert, zählt
 * dieselbe Abrechnung mehrfach — gemessen an ORDER-008: Faktor **2,4×** (3'825 „Turns" statt
 * 1'623, 69,3 Mio statt 28,7 Mio). Deshalb wird hier nach `message.id` dedupliziert.
 * Zahlen aus Reports vor diesem Fix (ORDER-006/007 im token-optimierung-plan.md) sind im
 * selben Maß überhöht.
 *
 * Benutzung (aus dem Repo-Root):
 *   node .claude/tools/token-report.mjs                  # neueste Session
 *   node .claude/tools/token-report.mjs --list           # alle Sessions auflisten
 *   node .claude/tools/token-report.mjs --last 3         # die letzten 3 Sessions
 *   node .claude/tools/token-report.mjs --session <uuid>
 *   node .claude/tools/token-report.mjs --exclude <uuid> # z.B. die laufende Session
 *   node .claude/tools/token-report.mjs --csv report.csv # Zeitachse zusätzlich als CSV
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// Näherungs-Gewichte, um verschiedene Token-Arten auf eine vergleichbare
// "billed-equivalent"-Zahl zu bringen (Anthropic-Cache-Preislogik).
const W_INPUT = 1.0
const W_OUTPUT = 1.0
const W_CACHE_CREATE = 1.25
const W_CACHE_READ = 0.1

const ROLE_RE = /agents[/\\]([A-Za-z0-9_-]+)\.md/
const KINDS = ['input', 'output', 'cache_create', 'cache_read', 'web_search', 'web_fetch']

function projectDir(cwd = process.cwd()) {
  // Claude Code kodiert den cwd, indem jedes Nicht-Alphanumerische zu '-' wird.
  const slug = cwd.replace(/[^A-Za-z0-9]/g, '-')
  return path.join(os.homedir(), '.claude', 'projects', slug)
}

function textOf(msg) {
  const c = msg?.content
  if (typeof c === 'string') return c
  if (Array.isArray(c)) {
    return c
      .map((b) => (typeof b === 'string' ? b : b?.type === 'text' ? b.text ?? '' : ''))
      .filter(Boolean)
      .join('\n')
  }
  return ''
}

/** Liefert {rows, role, firstUserPrompt}. rows = Liste von Nachrichten-Usage-Dicts (dedupliziert). */
function parseFile(file) {
  const rows = []
  const byId = new Map() // message.id -> Index in rows (Dedup, siehe Kopfkommentar)
  let attribution = null
  let firstUserPrompt = null
  let text
  try {
    text = fs.readFileSync(file, 'utf8')
  } catch {
    return { rows, role: null, firstUserPrompt: null }
  }
  for (const line of text.split('\n')) {
    const s = line.trim()
    if (!s) continue
    let o
    try {
      o = JSON.parse(s)
    } catch {
      continue
    }
    if (attribution === null && o.attributionAgent) attribution = o.attributionAgent
    const msg = o.message
    if (o.type === 'user' && firstUserPrompt === null && msg && typeof msg === 'object') {
      const t = textOf(msg)
      if (t) firstUserPrompt = t
    }
    if (!msg || typeof msg !== 'object') continue
    const usage = msg.usage
    if (!usage) continue
    const stu = usage.server_tool_use ?? {}
    const id = msg.id ?? o.uuid
    const seen = byId.get(id)
    if (seen !== undefined) {
      // Folgezeile derselben Nachricht: `usage` ist identisch, nur `output_tokens` wird
      // gestreamt und steht erst in der letzten Zeile vollständig da. Alles andere ignorieren.
      rows[seen].output = Math.max(rows[seen].output, usage.output_tokens ?? 0)
      continue
    }
    byId.set(id, rows.length)
    const input = usage.input_tokens ?? 0
    const cacheCreate = usage.cache_creation_input_tokens ?? 0
    const cacheRead = usage.cache_read_input_tokens ?? 0
    rows.push({
      timestamp: o.timestamp ?? null,
      model: msg.model ?? null,
      input,
      output: usage.output_tokens ?? 0,
      cache_create: cacheCreate,
      cache_read: cacheRead,
      web_search: stu.web_search_requests ?? 0,
      web_fetch: stu.web_fetch_requests ?? 0,
      // Kontextgröße dieses Turns = alles, was das Modell vorne im Prompt gesehen hat.
      ctx: input + cacheCreate + cacheRead,
    })
  }
  // Rolle: BOLEX-Spawns fahren im `general-purpose`-Vehikel, aber der Spawn-Prompt nennt
  // die echte Rolle ("lies .../agents/<name>.md"). Diese hat Vorrang, sonst attributionAgent.
  let role = null
  const m = firstUserPrompt ? ROLE_RE.exec(firstUserPrompt) : null
  if (m) role = m[1]
  if (role === null && attribution) role = attribution
  return { rows, role, firstUserPrompt }
}

function totals(rows) {
  const t = Object.fromEntries(KINDS.map((k) => [k, 0]))
  for (const r of rows) for (const k of KINDS) t[k] += r[k]
  t.messages = rows.length
  t.billed_equiv = Math.round(
    t.input * W_INPUT + t.output * W_OUTPUT + t.cache_create * W_CACHE_CREATE + t.cache_read * W_CACHE_READ,
  )
  // Kontextkurve: Ø und Spitze. Der Deckel (M8) gilt auf DIESE Zahlen, nicht auf die Summen.
  t.avg_ctx = rows.length ? Math.round(rows.reduce((a, r) => a + r.ctx, 0) / rows.length) : 0
  t.max_ctx = rows.length ? Math.max(...rows.map((r) => r.ctx)) : 0
  return t
}

/**
 * Cache-Resets: der gesamte Kontext wird neu erzeugt (teuer, ×1.25), statt gelesen (billig, ×0.1).
 * Erkennung: der Vorgänger-Turn trug einen großen Kontext, dieser Turn liest fast nichts aus dem
 * Cache und schreibt stattdessen einen großen Block neu. Typische Auslöser: Pause > 5 min
 * (Cache-TTL läuft ab, während der Agent auf einen Subagenten wartet) oder eine Änderung am
 * Prompt-Anfang (z. B. `ToolSearch` lädt neue Tool-Schemas und entwertet alles dahinter).
 */
function cacheResets(rows) {
  const out = []
  for (let i = 1; i < rows.length; i++) {
    const p = rows[i - 1]
    const c = rows[i]
    if (p.ctx > 60000 && c.cache_read < 30000 && c.cache_create > 40000) {
      const gapMin =
        p.timestamp && c.timestamp ? (new Date(c.timestamp) - new Date(p.timestamp)) / 60000 : null
      out.push({ index: i, gapMin, cache_create: c.cache_create, timestamp: c.timestamp })
    }
  }
  return out
}

const fmt = (n) => n.toLocaleString('en-US').replace(/,/g, "'")

/** Sammelt Haupt-Session + alle Subagenten-Dateien darunter. */
function collectSession(sessionPath) {
  const sid = path.basename(sessionPath, '.jsonl')
  const units = []
  const main = parseFile(sessionPath)
  units.push({ label: 'HAUPT-SESSION (oberste Loop)', role: 'main', path: sessionPath, rows: main.rows })
  const subdir = path.join(path.dirname(sessionPath), sid, 'subagents')
  const subs = fs.existsSync(subdir)
    ? fs
        .readdirSync(subdir, { recursive: true, encoding: 'utf8' })
        .filter((p) => /agent-.*\.jsonl$/.test(p))
        .map((p) => path.join(subdir, p))
        .sort()
    : []
  for (const sub of subs) {
    const { rows, role } = parseFile(sub)
    const aid = path.basename(sub, '.jsonl').slice('agent-'.length)
    units.push({ label: role ?? `agent:${aid.slice(0, 10)}`, role: role ?? aid, path: sub, rows })
  }
  return { sid, units, firstUserPrompt: main.firstUserPrompt }
}

function printReport(sessionPath, csvPath = null) {
  const { sid, units, firstUserPrompt } = collectSession(sessionPath)
  console.log(`\n# BOLEX Token-Report — Session ${sid}`)
  console.log(`Datei: ${sessionPath}`)
  if (firstUserPrompt) {
    const head = firstUserPrompt.replace(/\s+/g, ' ').trim().slice(0, 160)
    console.log(`Erster Prompt: ${head}`)
  }

  const grand = Object.fromEntries([...KINDS, 'messages', 'billed_equiv'].map((k) => [k, 0]))
  const perUnit = []
  const allRows = []
  for (const u of units) {
    const t = totals(u.rows)
    perUnit.push({ label: u.label, t, rows: u.rows })
    for (const k of Object.keys(grand)) grand[k] += t[k]
    for (const r of u.rows) allRows.push({ actor: u.label, ...r })
  }

  console.log('\n## Verbrauch je Einheit (Agent)')
  console.log(
    '| Einheit | Modell | Turns | Ø-Ktx | Max-Ktx | Output | Cache-Create | Cache-Read | Web | Auto-Load* | Billed-Äq. |',
  )
  console.log('|---|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|')
  for (const { label, t, rows } of perUnit) {
    const model = rows.length ? rows[0].model : '-'
    const modelShort = (model ?? '-').replace('claude-', '').replace('-20251001', '')
    const autoLoad = rows.length ? rows[0].cache_create : 0
    const web = t.web_search + t.web_fetch
    // Deckel-Verstoß (M8: ≤ 40 Turns / ≤ 100k Kontext) direkt in der Zeile markieren.
    const flag = t.messages > 40 || t.max_ctx > 100000 ? ' ⚠' : ''
    console.log(
      `| ${label}${flag} | ${modelShort} | ${t.messages} | ${fmt(t.avg_ctx)} | ${fmt(t.max_ctx)} | ${fmt(t.output)} | ` +
        `${fmt(t.cache_create)} | ${fmt(t.cache_read)} | ${web} | ${fmt(autoLoad)} | ${fmt(t.billed_equiv)} |`,
    )
  }
  console.log(
    '\n*Auto-Load = `cache_creation` der ERSTEN Antwort dieses Spawns ' +
      '(≈ frisch geladener Kontext: System-Prompt + CLAUDE.md + Rollen-Datei + Task).',
  )
  console.log('⚠ = Deckel gerissen (M8: > 40 Turns oder > 100k Kontext) — segmentieren.')

  // --- Cache-Resets je Einheit
  const resetRows = []
  for (const { label, rows } of perUnit) for (const r of cacheResets(rows)) resetRows.push({ label, ...r })
  const resetSum = resetRows.reduce((a, r) => a + r.cache_create, 0)
  console.log(
    `\n## Cache-Resets (voller Kontext neu erzeugt statt gelesen) — ${resetRows.length} Ereignisse, ` +
      `${fmt(resetSum)} Tokens → **${fmt(Math.round(resetSum * W_CACHE_CREATE))} Billed-Äq.**`,
  )
  if (resetRows.length) {
    console.log('| Einheit | Turn | Pause davor | neu erzeugt | billed |')
    console.log('|---|--:|--:|--:|--:|')
    for (const r of resetRows.sort((a, b) => b.cache_create - a.cache_create)) {
      const gap = r.gapMin === null ? '—' : `${r.gapMin.toFixed(1)} min`
      console.log(
        `| ${r.label} | ${r.index} | ${gap} | ${fmt(r.cache_create)} | ${fmt(Math.round(r.cache_create * W_CACHE_CREATE))} |`,
      )
    }
    console.log(
      '\nPause > 5 min ⇒ Cache-TTL abgelaufen (Agent wartete auf einen Subagenten) — Gegenmittel: ' +
        'breitere Wellen, kleinerer Orchestrator-Kontext. Pause < 1 min ⇒ Prompt-Anfang geändert ' +
        '(meist `ToolSearch`/Skill-Load) — Gegenmittel: in koordinierenden Kontexten verboten.',
    )
  }

  const nAgents = units.filter((u) => u.role !== 'main').length
  console.log('\n## Gesamt (ganzer Auftrag)')
  const ccBilled = Math.round(grand.cache_create * W_CACHE_CREATE)
  const crBilled = Math.round(grand.cache_read * W_CACHE_READ)
  const share = (v) => (grand.billed_equiv ? ` (${((v / grand.billed_equiv) * 100).toFixed(1)} %)` : '')
  console.log(`- Gespawnte (Sub-)Agenten: **${nAgents}**`)
  console.log(`- Turns gesamt (dedupl.):  **${grand.messages}**`)
  console.log(`- Input (frisch):          **${fmt(grand.input)}**`)
  console.log(`- Output:                  **${fmt(grand.output)}**${share(grand.output)}`)
  console.log(`- Cache-Create (teuer):    **${fmt(grand.cache_create)}** → billed ${fmt(ccBilled)}${share(ccBilled)}`)
  console.log(`- Cache-Read (billig):     **${fmt(grand.cache_read)}** → billed ${fmt(crBilled)}${share(crBilled)}`)
  console.log(`- Web (search+fetch):      **${grand.web_search + grand.web_fetch}**`)
  console.log(`- **Billed-Äquivalent:     ~${fmt(grand.billed_equiv)} Tokens**`)
  const totalRaw = grand.input + grand.output + grand.cache_create + grand.cache_read
  console.log(`- Roh-Tokens (Summe aller Arten): ${fmt(totalRaw)}`)

  allRows.sort((a, b) => String(a.timestamp ?? '').localeCompare(String(b.timestamp ?? '')))
  if (allRows.length) {
    console.log('\n## Zeitachse (wann) — erste/letzte Aktivität')
    console.log(`- Start: ${allRows[0].timestamp}`)
    console.log(`- Ende:  ${allRows[allRows.length - 1].timestamp}`)
  }

  if (csvPath) {
    const esc = (v) => (/[",\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ''))
    const lines = [['timestamp', 'actor', 'model', 'input', 'output', 'cache_create', 'cache_read', 'web_search', 'web_fetch'].join(',')]
    for (const r of allRows) {
      lines.push(
        [r.timestamp, r.actor, r.model, r.input, r.output, r.cache_create, r.cache_read, r.web_search, r.web_fetch]
          .map(esc)
          .join(','),
      )
    }
    fs.writeFileSync(csvPath, lines.join('\n') + '\n', 'utf8')
    console.log(`\nZeitachse als CSV geschrieben: ${csvPath}`)
  }

  return { sid, grand, perUnit, nAgents }
}

function sessionFiles(dir) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.jsonl'))
    .map((f) => path.join(dir, f))
    .map((p) => ({ p, mtime: fs.statSync(p).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime)
}

function listSessions(dir) {
  console.log('Sessions (neueste zuerst):')
  for (const { p, mtime } of sessionFiles(dir)) {
    const sid = path.basename(p, '.jsonl')
    const subdir = path.join(dir, sid, 'subagents')
    const nSub = fs.existsSync(subdir) ? fs.readdirSync(subdir).filter((f) => /^agent-.*\.jsonl$/.test(f)).length : 0
    const ts = new Date(mtime).toISOString().slice(0, 16).replace('T', ' ')
    console.log(`  ${sid}  [${ts}]  Subagenten: ${nSub}`)
  }
}

function main() {
  const argv = process.argv.slice(2)
  const flag = (name) => {
    const i = argv.indexOf(name)
    return i >= 0 ? argv[i + 1] : null
  }
  const dir = projectDir()
  if (!fs.existsSync(dir)) {
    console.error(`Projekt-Transkript-Ordner nicht gefunden: ${dir}`)
    process.exit(1)
  }
  if (argv.includes('--list')) return listSessions(dir)

  const csvPath = flag('--csv')
  const session = flag('--session')
  if (session) {
    const p = path.join(dir, `${session}.jsonl`)
    if (!fs.existsSync(p)) {
      console.error(`Session nicht gefunden: ${p}`)
      process.exit(1)
    }
    printReport(p, csvPath)
    return
  }

  const exclude = new Set(argv.filter((a, i) => argv[i - 1] === '--exclude'))
  const since = flag('--since')
  let files = sessionFiles(dir).filter(({ p }) => !exclude.has(path.basename(p, '.jsonl')))
  if (since) {
    const cutoff = new Date(since).getTime()
    files = files.filter(({ mtime }) => mtime >= cutoff)
  }
  if (!files.length) {
    console.error('Keine passende Session gefunden.')
    process.exit(1)
  }
  const last = Number(flag('--last') ?? 1)
  for (const { p } of files.slice(0, last)) printReport(p, last === 1 ? csvPath : null)
}

main()
