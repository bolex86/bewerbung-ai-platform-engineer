# Workflow: Software Factory

Deklarative State-Machine. **Kein Code, keine Prompts** — nur Reihenfolge, Bedingungen,
Zustandsübergänge. Der Orchestrator liest `state/project-state.json`, schlägt hier den
nächsten Schritt nach, spawnt den Agenten, schreibt State, wiederholt.

Legende:
- `GATE(Benedikt)` = **Rückgabe an den Aufrufer** (kein Inline-Halt): der Orchestrator schreibt
  State, setzt `wartetAuf`, gibt einen `gate_offen`-Block zurück und **endet**. Details im
  **Gate-Protokoll** unten. Ein Subagent kann Benedikt nicht selbst fragen — nur die oberste
  Session kann das.
- `retries` = Zähler pro Task im State; Cap = 2, danach `ESKALATION(Benedikt)`
- `spawn X` = Agent X starten und auf strukturiertes Ergebnis warten
- `grün/rot` = **maschinelle Tatsache aus dem Verifikations-Log**, nicht aus Agenten-Prosa
  (siehe **Verifikations-Protokoll** unten)

## Phasen & Übergänge

| # | WENN Zustand | UND Bedingung | DANN |
|---|--------------|---------------|------|
| 1 | `phase == init` | Auftrag liegt vor | `spawn product-manager` → `phase = analyse` |
| 2 | `phase == analyse` | PM-Ergebnis `done` | **GATE(Benedikt)** → `spawn architect` → `phase = architektur` |
| 3 | `phase == architektur` | Architektur `done` (Architect hat **Triage** mitgeliefert) | Orchestrator schreibt `benötigteSpezialisten` + `performanceRelevant` in den State. **GATE(Benedikt)** → nach Freigabe weiter mit 3a **oder** 3b (je nach Triage) |
| 3a| `phase == architektur`, Gate frei | `benötigteSpezialisten.length >= 2` (echte Webanwendung: mehrere Spezialisten mit Abhängigkeiten) | `spawn planner` → `phase = planung` |
| 3b| `phase == architektur`, Gate frei | `benötigteSpezialisten.length <= 1` (Ein-Spezialist, z. B. statischer Ein-Seiter) | **Planungsphase kollabiert** — kein Planner, keine atomaren Tasks (es gibt keinen Cross-Agent-Graphen zu bauen). → `phase = implementierung` |
| 4 | `phase == planung` | Epics + Tasks + Graph `done` | `phase = implementierung` |
| 5 | `phase == implementierung` | Arbeit offen | **parallel** `spawn` **nur die Agenten aus `benötigteSpezialisten`**. **Mit Planner:** je Agent seine Tasks, nur solche mit erfüllten Abhängigkeiten; Agenten ohne Tasks werden nicht gespawnt. **Ohne Planner (kollabiert):** der eine Spezialist baut direkt gegen Architektur/DOM-Contract + User Stories — die **Akzeptanzkriterien der Stories sind die Definition of Done**. |
| 6 | `phase == implementierung` | ein Ergebnis zurück | Ergebnis in State schreiben; bei Planner-Pfad nächste abhängige Tasks freigeben (Handoff erst am Phasenende, konsolidiert) |
| 7 | `phase == implementierung` | alle Tasks `code-fertig` | **Kein Spawn.** Jeder Bau-Agent hat seinen Lauf schon gefahren: der Orchestrator liest die **Verifikations-Logs der Welle** (`lauf-<n>-backend.log`, `lauf-<n>-frontend.log`) und leitet grün/rot aus den Exit-Codes ab |
| 7b| `phase == implementierung` | ein erwarteter Log **fehlt** ODER ist **älter als der letzte Codestand** der Welle (ein anderer Agent hat danach geschrieben) | **Nachlauf:** denselben Bau-Agenten kurz neu spawnen — **nur ausführen und loggen, kein Code**; `frontend`, wenn eine E2E-Suite existiert, sonst `backend`. Dieser Nachlauf über den **integrierten** Stand ist dann der maßgebliche Lauf |
| 8 | Tests | **grün** | `phase = integration` |
| 8b| Tests | **rot** UND `retries < 2` | zurück an verantwortlichen Agenten mit Fehlerbericht; `retries++` |
| 8c| Tests | **rot** UND `retries == 2` | **ESKALATION(Benedikt)** |
| 9 | `phase == integration` | Merge + API-Konsistenz + Build grün | `spawn reviewer` → `phase = qualitaet` |
| 10| `phase == qualitaet` | Reviewer `done` | `spawn security` |
| 10b| Security | kritisches Finding UND `retries < 2` | zurück an verantwortlichen Agenten; `retries++` |
| 10c| Security | kritisches Finding UND `retries == 2` | **ESKALATION(Benedikt)** |
| 11| `phase == qualitaet` | Security `done` UND `performanceRelevant == true` | `spawn performance` |
| 11b| `phase == qualitaet` | Security `done` UND `performanceRelevant == false` | `performance` **übersprungen** (kein Laufzeit-/Backend-Perf-Surface; `frontend` deckt Lighthouse/Kontrast in seinem Lauf ab) |
| 12| `phase == qualitaet` | alle Qualitäts-Agenten `done` UND Build+Tests grün | `phase = dokumentation` |
| 13| `phase == dokumentation` | Documentation `done` | `spawn librarian` (Destillat) → `phase = release` |
| 14| `phase == release` | Destillat `done` | **GATE(Benedikt)** → `spawn release` |
| 15| `phase == release` | Release `done` | `phase = fertig`; Firmen-State an CEO zurückmelden |

## Harte Regeln (nicht verhandelbar)

- **Verifikations-Gate (Zeile 7–8):** Kein Übergang nach `integration` ohne real
  ausgeführten, grünen Build + grüne Tests. Agenten-Behauptungen zählen nicht.
- **Single-Writer:** Nur der Orchestrator schreibt `project-state.json` und die Handoffs.
- **Handoffs pro Phase:** Ein konsolidiertes Handoff je abgeschlossener Phase nach
  `handoffs/<ORDER-ID>/<phase>-handoff.md` (nicht pro Task) — bündelt alle Agenten der Phase.
- **Werk pro Abteilung:** Alle Artefakte landen unter `<abteilungsOrdner>` (= `<projektOrdner>/Development`).
- **Rework-Cap = 2**, dann Eskalation. Der `retries`-Zähler lebt im State pro Task.
- **Kleine Kontexte:** Jeder Agent bekommt nur Task + die von ihm benötigten Dateien.
- **Auftrags-Triage (Right-Sizing):** Die Pipeline skaliert mit dem Auftrag. Die Triage
  (`benötigteSpezialisten` + `performanceRelevant`) wird **vom Architect** gesetzt (er kennt den
  Stack) und vom Orchestrator in den State geschrieben. Sie steuert **zwei** Dinge:
  1. **Ob die Planungsphase läuft** (Zeile 3a/3b): mehrere Spezialisten → `planner`;
     ein Spezialist → Planung kollabiert (Stories statt atomarer Tasks). Der Planner ist damit
     selbst right-sized — er existiert für den **Cross-Agent-Abhängigkeitsgraphen** einer echten
     App, nicht für Ein-Seiter.
  2. **Welche Agenten in Implementierung/Qualität spawnen.** Beispiel statische Ein-Seiten-Site:
     `benötigteSpezialisten = [frontend]`, `performanceRelevant = false` → `backend`, `database`,
     `devops`, `performance` **und** `planner` laufen gar nicht. Beispiel Webanwendung:
     `[frontend, backend, database]` → `planner` + diese drei laufen voll.
  **PM, Architect, Reviewer, Security, Documentation, Librarian, Release laufen immer** —
  sie sind auftragsunabhängig nötig (Security ist Release-Gate). Der **Planner läuft bedingt**
  (nur bei ≥2 Spezialisten). Kein Agent, der etwas beizutragen hat, wird wegoptimiert →
  **keine Qualitätseinbuße, nur weniger Leerlauf**.
- **Kein separater Test-Agent (seit 2026-08-24).** Wer Code schreibt, schreibt und fährt seine
  Tests: **`backend`** besitzt Unit- und Integrationstests, **`frontend`** besitzt Komponententests
  und die **E2E-Suite** (die als einzige den integrierten Stand sieht). Die Verifikation bleibt
  unverändert streng — sie hängt weiter an gelesenen Exit-Codes aus Log-Dateien, nur erzeugen die
  jetzt die Bau-Agenten selbst. Fällt in einem Auftrag **weder `backend` noch `frontend`** an
  (reiner `database`/`devops`-Zuschnitt), benennt der Architect in der Triage, wer den
  Verifikationslauf fährt.

## Gate- & Eskalations-Protokoll (Rückgabe & Wiederaufnahme)

Ein Subagent kann Benedikt nicht interaktiv fragen und dabei pausieren. Ein Gate ist deshalb
**kein Inline-Halt**, sondern ein **sauberer Rücksprung** an den Aufrufer (CEO / oberste
Session). Das ist die tragende Mechanik des ganzen Workflows.

**Anhalten (Orchestrator, wenn die Tabelle ein `GATE` oder `ESKALATION` erreicht):**
1. Alle bis dahin offenen Agenten-Ergebnisse in State + Handoffs schreiben.
2. `phase` auf die abgeschlossene Phase stehen lassen; `gates.<name> = "ausstehend"` setzen.
3. `wartetAuf = "gate:<name>"` (bzw. `"eskalation"`) im State setzen.
4. Einen strukturierten Block zurückgeben und **den Lauf beenden** (nicht weiterspawnen):
   ```
   ## ERGEBNIS
   - STATUS: gate_offen | eskalation
   - GATE: produktvision | architektur | release        (bei gate_offen)
   - VORLAGE: <Artefaktpfade, die Benedikt prüfen soll>
   - ENTSCHEIDUNG-NÖTIG: <die konkrete Frage an Benedikt>
   - GRUND: <bei eskalation: Task, 2× fehlgeschlagen, Fehlerbericht>
   ```

**Wiederaufnehmen (Orchestrator wird vom Aufrufer mit der Entscheidung neu gestartet):**
Der Orchestrator liest zuerst `wartetAuf` aus dem State und wendet die Entscheidung an:
- **freigegeben** → `gates.<name> = "freigegeben"`, `wartetAuf = null`, weiter mit der Tabelle.
- **abgelehnt** → `gates.<name> = "abgelehnt"`; Lauf beenden und an CEO zurückmelden (kein
  Fortschritt ohne Freigabe).
- **nachkorrigieren** → Korrekturnotiz an den verantwortlichen Agenten der betroffenen Phase
  routen (wie Rework, aber **von Benedikt ausgelöst** — verbraucht den `retries`-Cap **nicht**),
  Phase erneut durchlaufen, danach wieder ins Gate.

## Verifikations-Protokoll (Evidenz, nicht Behauptung)

`grün/rot` ist eine **Datei-Tatsache**, kein Prosa-Satz. Ablauf an Zeile 7–8 (und jedem
späteren Testlauf):
1. **Der Orchestrator gibt beim Spawn die Lauf-Nummer mit** (`tests.laufNr` aus dem State, pro
   Welle hochgezählt) — sonst überschreiben sich die Logs.
2. **Jeder Bau-Agent** führt am Ende seines Segments Build + seine Tests via `Bash` aus und
   schreibt **rohe Ausgabe + Exit-Codes** nach
   `<abteilungsOrdner>/verification/lauf-<n>-<rolle>.log` (`<rolle>` = `backend` | `frontend`).
3. Er gibt in seinem `## ERGEBNIS` **den Log-Pfad und die Exit-Codes** zurück — nicht bloß „grün".
4. **Der Orchestrator liest die Logs** aller beteiligten Bau-Agenten und prüft für **jeden**
   `build_exit == 0` und `tests_exit == 0`. Erst wenn **alle** erwarteten Logs vorliegen und
   **alle** null sind, setzt er `build.status` / `tests.status` auf grün. Fehlt ein Log oder
   widerspricht er der Prosa (Agent sagt „grün", Exit ≠ 0) → als **rot** behandeln und als
   Integritätsproblem eskalieren.
5. **Integrierter Stand (Zeile 7b):** Ein Log zählt nur für den Codestand, gegen den er lief. Hat
   nach dem Lauf eines Agenten ein anderer noch geschrieben, ist ein **Nachlauf** fällig — derselbe
   Bau-Agent, kurz gespawnt, nur ausführen und loggen. Bei Fullstack ist das der `frontend`, weil
   seine E2E-Suite beide Seiten zusammen prüft.
6. `tests.logs` (Pfade je Rolle) und `tests.laufNr` wandern in den State, damit der Übergang
   nachprüfbar ist.

So hängt das Verifikations-Gate an gelesenen Exit-Codes, nicht an einer Behauptung.
