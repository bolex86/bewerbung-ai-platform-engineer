# Workflow: Marketing Factory

Deklarative State-Machine. **Kein Code, keine Prompts** — nur Reihenfolge, Bedingungen,
Zustandsübergänge. Der Orchestrator liest `state/project-state.json`, schlägt hier den
nächsten Schritt nach, spawnt den Agenten, schreibt State, wiederholt.

Legende:
- `GATE(Benedikt)` = **Rückgabe an den Aufrufer** (kein Inline-Halt): der Orchestrator schreibt
  State, setzt `wartetAuf`, gibt einen `gate_offen`-Block zurück und **endet**. Details im
  **Gate-Protokoll** unten. Ein Subagent kann Benedikt nicht selbst fragen — nur die oberste
  Session kann das.
- `gestaltungsRunden.strategie` = Zähler der kundengetriebenen Korrekturschleifen am Strategie-Gate;
  Cap = **2**, danach `ESKALATION(Benedikt)`.
- `spawn X` = Agent X starten und auf strukturiertes Ergebnis warten.

## Phasen & Übergänge

| # | WENN Zustand | UND Bedingung | DANN |
|---|--------------|---------------|------|
| 0 | `phase == init` | `marktRecherche == true` UND `markt-scout ∉ abgeschlosseneAgenten` | `spawn markt-scout` — 3–6 gezielte Websuchen → `docs/marktanalyse.md` (quellenbelegt: wie der Wettbewerb positioniert/kommuniziert + Lücken). Bleibt `phase = init` |
| 1 | `phase == init` | `marktRecherche == false` **ODER** `markt-scout ∈ abgeschlosseneAgenten` | `spawn marketing-lead` — **ein** Pass: Brief + Strategie (Positionierung + Kernbotschaft + **ein** Beispiel-Hook) + Messaging-Framework + **Triage** (`strategieGateNötig` bool, `benötigteSpezialisten` ⊆ copywriter/gtm-planner/preview-builder). Liest `docs/marktanalyse.md` **read-only** (falls vorhanden, für die Differenzierung). → `phase = strategie` |
| 2 | `phase == strategie` | `strategieGateNötig == true` | **GATE 1 (Strategie-Richtung)** — Benedikt bestätigt die Positionierung/Botschaft, bevor Copy produziert wird |
| 2b| `phase == strategie` | `strategieGateNötig == false` | `gates.strategie = "übersprungen"` → `phase = produktion` (Mini-Auftrag) |
| 3 | GATE 1 | **freigegeben** | `phase = produktion` |
| 4 | `phase == produktion` | Strategie steht | **parallel** `spawn` **nur** `benötigteSpezialisten`: `copywriter` (Copy für **alle** Slots + Kanal-Varianten), `gtm-planner` (`gtm-plan.md`), `preview-builder` (gerenderte `index.html`) |
| 5 | `phase == produktion` | alle Produktions-Agenten `done` | `phase = contract` |
| 6 | `phase == contract` | Copy steht | `spawn documentation` → `messaging-decisions.md` (bindender Vertrag + **Slot-Contract**) + `README.md` + `HANDOVER.md` **nur bei** `modus == zulieferer` → `phase = destillat` |
| 9 | `phase == destillat` | Contract + Copy stehen | `spawn librarian` (Destillat) → `phase = uebergabe` |
| 10| `phase == uebergabe` | `modus == standalone` | Werk ist fertig → an CEO zurückmelden (inkl. gerenderter `index.html` zur Kunden-Sicht) → `phase = fertig` |
| 11| `phase == uebergabe` | `modus == zulieferer` | `HANDOVER.md` liegt vor (in Phase 6 geschrieben) → an CEO zurückmelden — **CEO** reicht das Werk an Development/SocialMedia weiter → `phase = fertig` |

## Gestaltungs-Schleife am Strategie-Gate (kundengetrieben, Cap = 2)

Positionierungs-Iteration ist Geschmackssache und läuft über GATE 1, nicht über den maschinellen
Rework-Cap. Wenn Benedikt an GATE 1 **nachkorrigiert** („andere Zielgruppe, direkterer Ton"):

- Der Orchestrator erhöht `gestaltungsRunden.strategie` und routet die Korrekturnotiz an den
  `marketing-lead`.
- Die Strategie-Phase wird erneut durchlaufen, danach wieder ins Gate.
- **Cap = 2.** Nach der 2. Korrekturschleife ohne „passt" → **ESKALATION(Benedikt)**
  („wir sind bei Runde 2 — festzurren oder Auftrag anpassen?"). Kein endloses Kreisen.

## Harte Regeln (nicht verhandelbar)

- **Ein Gate:** Nur **GATE 1 (Strategie-Richtung)** hält an — früh und billig, per Triage skippbar.
  Es gibt **kein** Copy-Freigabe-Gate. Bei `standalone` geht das fertige, verifizierte Werk (inkl.
  gerenderter `index.html`) an Benedikt zurück; er prüft es als Kunde und kann Rework anstoßen,
  aber die Pipeline hält nicht formal an.
- **Single-Writer:** Nur der Orchestrator schreibt `project-state.json` und die Handoffs.
- **Handoffs pro Phase:** Ein konsolidiertes Handoff je abgeschlossener Phase nach
  `handoffs/<ORDER-ID>/<phase>-handoff.md` (nicht pro Task) — bündelt alle Agenten der Phase.
- **Werk pro Abteilung:** Alle Artefakte landen unter `<abteilungsOrdner>` (= `<projektOrdner>/Marketing`).
- **Ansehbarkeit:** Die Copy-Vorschau liegt als **gerenderte `index.html`** vor, die Benedikt im
  Browser öffnet — kein Rohtext, kein JSON-Dump. Sie ist Deliverable (kein Gate-Artefakt mehr).
- **Auftrags-Triage (Right-Sizing):** Der Orchestrator spawnt in der Produktion **nur**
  `benötigteSpezialisten`. Beispiel „nur 3 Betreffzeilen": `strategieGateNötig = false`,
  `benötigteSpezialisten = [copywriter]` → `gtm-planner`, `preview-builder` laufen **gar nicht**.
  `marketing-lead`, `documentation`, `librarian` laufen immer.
- **Marktanalyse (optional):** `markt-scout` läuft **nur** bei `marktRecherche == true` (vom
  CEO/Auftrag bei `init` gesetzt; Default `true`, bei Mini-/Offline-Aufträgen `false`) — **vor**
  dem `marketing-lead` und produziert `docs/marktanalyse.md`. Fällt die Suche aus/ist dünn, läuft
  der `marketing-lead` trotzdem (Wettbewerbs-Intel ist Kür, nicht Gate).
- **Marktanalyse ist Signal, nicht Metrik, und quellenbelegt:** `marktanalyse.md` trägt zu **jedem**
  Befund Quelle + Datum (auditierbar trotz nichtdeterministischer Websuche). **Keine** erfundenen
  Marktgrößen/-anteile — die hat Marketing nicht belastbar.
- **Ownership:** Marketing **besitzt** die verbale Ebene + den Slot-Contract in
  `messaging-decisions.md`. Marken-Mood erbt es von DesignSystem read-only; plattform-native
  Social-Posts gehören SocialMedia. Bei verketteten Aufträgen erben Development (`copy/`) und
  SocialMedia (`messaging-decisions.md`) das Werk **read-only**.

## Gate- & Eskalations-Protokoll (Rückgabe & Wiederaufnahme)

Ein Subagent kann Benedikt nicht interaktiv fragen und dabei pausieren. Ein Gate ist deshalb
**kein Inline-Halt**, sondern ein **sauberer Rücksprung** an den Aufrufer (CEO / oberste Session).

**Anhalten (Orchestrator, wenn die Tabelle ein `GATE` oder `ESKALATION` erreicht):**
1. Alle bis dahin offenen Agenten-Ergebnisse in State + Handoffs schreiben.
2. `phase` auf die abgeschlossene Phase stehen lassen; `gates.strategie = "ausstehend"` setzen.
3. `wartetAuf = "gate:strategie"` (bzw. `"eskalation"`) im State setzen.
4. Einen strukturierten Block zurückgeben und **den Lauf beenden** (nicht weiterspawnen):
   ```
   ## ERGEBNIS
   - STATUS: gate_offen | eskalation
   - GATE: strategie                                     (bei gate_offen)
   - VORLAGE: <Artefaktpfade — strategie.md / messaging.md>
   - ENTSCHEIDUNG-NÖTIG: <die konkrete Frage an Benedikt>
   - GRUND: <bei eskalation: 2× Gestaltungs-Schleife, Bericht>
   ```

**Wiederaufnehmen (Orchestrator wird mit der Entscheidung neu gestartet):**
Der Orchestrator liest zuerst `wartetAuf` aus dem State und wendet die Entscheidung an:
- **freigegeben** → `gates.strategie = "freigegeben"`, `wartetAuf = null`, weiter mit der Tabelle.
- **abgelehnt** → `gates.strategie = "abgelehnt"`; Lauf beenden und an CEO zurückmelden.
- **nachkorrigieren** → Korrekturnotiz an den `marketing-lead` routen,
  `gestaltungsRunden.strategie++`, Strategie-Phase erneut durchlaufen, danach wieder ins Gate. Bei
  `gestaltungsRunden.strategie == 2` ohne Freigabe → Eskalation.
