# Schema: project-state.json

Der **aktuelle Zustand** eines Development-Auftrags — nicht seine Geschichte. **Nur der
Orchestrator schreibt.** Agenten lesen nur.

## State-Disziplin: Fakten, keine Prosa
Der Orchestrator liest diese Datei bei **jedem** Schritt — jedes Zeichen kostet also mehrfach.
Halte sie **knapp und faktisch**: Pfade, Exit-Codes, Status, Zahlen (Tasks/Selektoren). **Keine**
Begründungs-Sätze, keine Erzähl-Prosa, kein „warum" — Rationale gehört ins Phasen-Handoff, nicht
in den State.

## Harte Grenzen (M13, seit 2026-08-22 verbindlich)

1. **Geschlossene Schlüsselmenge.** Erlaubt sind **ausschließlich** die Felder aus der Tabelle
   unten. Felder außerhalb der Tabelle sind **kein** Freibrief für Fließtext — sie sind verboten.
2. **Keine datumsgestempelten Ad-hoc-Schlüssel.** `k5DashboardAbgeschlossen2026_08_21`,
   `reworkSegment5_429Fix2026_08_21`, `notizen` und Gleichartiges gehören **nicht** in den Zustand.
   Ein abgeschlossenes Segment ist Geschichte, kein Zustand.
3. **Deckel: ~2k Token (~8 KB).** Wird er überschritten, ist das ein Fehler, kein Wachstum —
   aufräumen, bevor es weitergeht.
4. **Historie gehört ins Journal.** Für jedes Segment schreibt **der Spezialist** sein
   Ergebnisprotokoll nach `<abteilungsOrdner>/state/journal/<segment>.md` (Was gebaut, welche
   Dateien, welcher Verifikationslauf, was offen). Der Orchestrator trägt im State nur
   `segmente[]`-Statuszeile + Pfad nach und liest das Journal **nur bei Bedarf**.

**Warum so streng (gemessen, ORDER-008-DEV):** Die Datei wuchs auf **105 KB / 45 Top-Level-Schlüssel**,
davon ~25 datumsgestempelte Ereignis-Einträge; `notizen` allein ~6'850 Token. Der *echte* Zustand
(`phase`, `gates`, `wartetAuf`, …) sind ~200 Token. Dadurch stieg ein einzelnes Lesen im Lauf des
Auftrags von ~1k auf **8–12k Token** — 30 Reads = 133k Token, nur um dasselbe immer wieder
mitzuschleppen. Der Orchestrator liest bei jedem Schritt.

## Felder

| Feld | Typ | Bedeutung |
|------|-----|-----------|
| `orderId` | string | Auftrags-ID, z. B. `ORDER-008-DEV` |
| `codeRoot` | string | Wurzel des zu bearbeitenden Codes, falls außerhalb des Auftragsordners (z. B. `D:\git\Beispielprojekt`) |
| `projekt` | string | Projektname |
| `projektOrdner` | string | Pfad zum Auftragsordner, z. B. `projects/ORDER-002-<slug>`. Enthält je Abteilung einen Unterordner |
| `abteilungsOrdner` | string | Werk-Wurzel dieser Abteilung: `<projektOrdner>/Development`. Wird jedem Spezialisten injiziert; alle `<abteilungsOrdner>/…`-Pfade lösen sich hierauf auf |
| `workflow` | string | aktiver Workflow (`software-factory` / `new-feature` / `hotfix`) |
| `phase` | string | `init` · `analyse` · `architektur` · `planung` (nur bei ≥2 Spezialisten; sonst übersprungen) · `implementierung` · `integration` · `qualitaet` · `dokumentation` · `release` · `fertig` |
| `techStack` | object | vom Architect festgelegt (Sprache, Framework, DB, ...) |
| `epics` | array | Epic-IDs |
| `tasks` | array | siehe Task-Objekt unten |
| `benötigteSpezialisten` | array | Triage (**vom Architect gesetzt**): Teilmenge von `backend`/`frontend`/`database`/`devops`, für die der Stack real Arbeit erzeugt. Steuert (1) ob der `planner` läuft (≥2 → ja) und (2) welche Agenten in der Implementierung spawnen |
| `performanceRelevant` | boolean | Triage (**vom Architect gesetzt**): `true` → `performance`-Agent läuft; `false` → wird übersprungen (kein Laufzeit-Perf-Surface) |
| `abgeschlosseneAgenten` | array | Agenten, die in dieser Phase fertig sind |
| `laufendeAgenten` | array | aktuell gespawnte Agenten |
| `build` | object | `{ status: "grün"\|"rot"\|"unbekannt", befehl, exitCode }` — vom Orchestrator aus dem Log gesetzt |
| `tests` | object | `{ status: "grün"\|"rot"\|"unbekannt", befehl, bestanden, fehlgeschlagen, exitCode, laufNr, logs }` — `logs` = Pfade der Verifikations-Logs **je Rolle** (`{ backend: "…/lauf-3-backend.log", frontend: "…/lauf-3-frontend.log" }`), geschrieben von den Bau-Agenten selbst; `laufNr` wird pro Lauf hochgezählt und beim Spawn mitgegeben. `status` ist erst grün, wenn **alle** erwarteten Logs vorliegen und **alle** Exit-Codes 0 sind |
| `gates` | object | `{ produktvision, architektur, release: "ausstehend"\|"freigegeben"\|"abgelehnt" }` |
| `wartetAuf` | string\|null | `null` im Normallauf; `"gate:<name>"` oder `"eskalation"`, wenn der Orchestrator angehalten und an den Aufrufer zurückgegeben hat. Beim nächsten Aufruf sein erstes Lesesignal für die Wiederaufnahme |
| `eskalationen` | array | offene Eskalationen an Benedikt |
| `segmente` | array | je abgeschlossenem Segment **eine Zeile**: siehe Segment-Objekt unten. Ersetzt die früheren datumsgestempelten Ad-hoc-Schlüssel |
| `journalOrdner` | string | `state/journal` (relativ zum `abteilungsOrdner`) — dort liegen die Ergebnisprotokolle der Spezialisten |
| `triage` | object | `{ benoetigteSpezialisten: [...], performanceRelevant: bool }` — kompakte Form der beiden Triage-Felder, vom Architect gesetzt |
| `bauReihenfolge` | array | grobe Phasen-Roadmap des Auftrags: `{ phase, name, migration, status }`, optional `haltVor: "gate:<name>"`. **Status in einem Wort** (`offen`/`abgeschlossen`/`nicht-development`) — Begründungen ins Handoff |
| `handoffs` | array | Pfade der geschriebenen Phasen-Handoffs (repo-relativ) |
| `retries` | object | Rework-Zähler je Task-ID, Cap = 2 |

## Segment-Objekt

| Feld | Typ | Bedeutung |
|------|-----|-----------|
| `id` | string | z. B. `K5-DASHBOARD-OPTIK` oder `P3-FE-03-B` |
| `status` | string | `offen` · `in-arbeit` · `abgeschlossen` · `segment-ende` · `blockiert` |
| `agent` | string | Rolle, die es bearbeitet hat |
| `journal` | string | Pfad zum Protokoll des Spezialisten, z. B. `state/journal/K5-DASHBOARD-OPTIK.md` |
| `verifikation` | string\|null | Pfad zum Verifikations-Log, sonst `null` |

**Mehr als diese fünf Felder je Segment gibt es nicht.** Alles Weitere — was genau gebaut wurde,
welche Dateien, welche Entscheidung, was offen blieb — steht im Journal, nicht hier.

## Task-Objekt

| Feld | Typ | Bedeutung |
|------|-----|-----------|
| `id` | string | z. B. `AUTH-001` |
| `titel` | string | |
| `status` | string | `offen` · `in-arbeit` · `code-fertig` · `done` · `blockiert` |
| `verantwortlicherAgent` | string | genau ein Agent |
| `betroffenerBereich` | string | z. B. `backend` |
| `abhaengigkeiten` | array | Task-IDs, die zuerst `done` sein müssen |
| `retries` | number | Rework-Zähler, Cap = 2 |
| `definitionOfDone` | string | Bedingung für `done` (inkl. grüner Build/Tests) |
| `handoff` | string | Pfad zum Handoff, sobald geschrieben |
