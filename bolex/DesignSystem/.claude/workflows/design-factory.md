# Workflow: Design Factory

Deklarative State-Machine. **Kein Code, keine Prompts** — nur Reihenfolge, Bedingungen,
Zustandsübergänge. Der Orchestrator liest `state/project-state.json`, schlägt hier den
nächsten Schritt nach, spawnt den Agenten, schreibt State, wiederholt.

Legende:
- `GATE(Benedikt)` = **Rückgabe an den Aufrufer** (kein Inline-Halt): der Orchestrator schreibt
  State, setzt `wartetAuf`, gibt einen `gate_offen`-Block zurück und **endet**. Details im
  **Gate-Protokoll** unten. Ein Subagent kann Benedikt nicht selbst fragen — nur die oberste
  Session kann das.
- `gestaltungsRunden.<gate>` = Zähler der kundengetriebenen Korrekturschleifen **pro Gate**;
  Cap = **2**, danach `ESKALATION(Benedikt)`.
- `spawn X` = Agent X starten und auf strukturiertes Ergebnis warten.

> **Keine maschinelle Verifikation mehr (2026-08-15):** Es gibt **keinen** Auditor-Agenten und
> **kein** maschinelles Prüf-Gate. Der `system-builder` **validiert seinen eigenen Output selbst**
> (`standards/testing.md`) und meldet das im Ergebnis; subjektive Qualität trägt das Kunden-Gate.

## Phasen & Übergänge

| # | WENN Zustand | UND Bedingung | DANN |
|---|--------------|---------------|------|
| 0 | `phase == init` | Marktanalyse/Konkurrenz-Kontext liegt vor | `spawn design-scout` (Haiku): leitet aus der Marktanalyse die echten Wettbewerber-Homepages ab, legt Desktop+Mobile-Screenshots nach `<abteilungsOrdner>/research/shots/` + `index.md`. → `phase = recherche` |
| 0b| `phase == init` | **kein** Konkurrenz-Kontext (keine Marktanalyse) | Scout übersprungen (der Lead sondiert die Kategorie selbst). → `phase = recherche` |
| 1 | `phase == recherche` | Auftrag liegt vor | `spawn design-lead` **einmal** (Opus, Art-Director): liest `research/shots/`, macht Kategorie-Audit → Designthese → Gates → Brief + **Triage** (`richtungsGateNötig` + `benötigteSpezialisten`) + — **falls** `richtungsGateNötig == true` — **bindende** Richtung (These, Token-Plan, Signature, Sperrliste, Abnahmekriterien) + **ein** gerenderter Sample-Mock im **selben** Lauf. → `phase = richtung` |
| 2 | `phase == richtung` | `richtungsGateNötig == true` | **GATE 1 (Richtung)** — der Sample-Mock liegt bereits aus Schritt 1 vor |
| 2b| `phase == richtung` | `richtungsGateNötig == false` | `gates.richtung = "übersprungen"` → `phase = mocks` (Mini-Auftrag, kein Sample nötig) |
| 3 | GATE 1 | **freigegeben** | `bildgenerierungNötig == true` UND `image-producer` in `benötigteSpezialisten` → `spawn image-producer` (Higgsfield-CLI): generiert die im Bildplan (`richtung.md`) bestellten Bilder nach `<abteilungsOrdner>/assets/generated/` + `manifest.json`. Sonst übersprungen. → `phase = mocks` |
| 3b| `image-producer` | `STATUS: übersprungen` (kein Bildplan / CLI nicht eingeloggt) | **nicht blockieren** — im Handoff vermerken; `mockup-designer` baut Platzhalter (`rules/bildgenerierung.md §5`). → `phase = mocks` |
| 4 | `phase == mocks` | Richtung steht | `spawn mockup-designer` (+ `brand-designer` **nur** wenn in `benötigteSpezialisten`: neue Logo/Icon-Assets) — volle Mockups der Schlüssel-Screens/Komponenten; bettet Bilder aus `assets/generated/` ein (bzw. Platzhalter, wenn keine da) |
| 5 | `phase == mocks` | Mocks `done` | **GATE 2 (Design-Freigabe)** — Benedikt öffnet die gerenderten Mocks und gibt frei |
| 6 | GATE 2 | **freigegeben** | `phase = systembau` |
| 7 | `phase == systembau` | Design freigegeben | **parallel** `spawn` **nur** `benötigteSpezialisten`: `system-builder` (`tokens.json`+`tokens.css` **und** Referenz-HTML/CSS-Galerie + DOM-Contract-Rohbau, in einem Lauf, mit Selbstvalidierung), `brand-designer` (finale Assets, **nur** wenn nötig) |
| 8 | `phase == systembau` | alle System-Agenten `done` | `phase = contract` |
| 9 | `phase == contract` | System steht | `spawn documentation` **einmal**: `design-decisions.md` (bindender Vertrag + **DOM-Contract** = `data-testid`-Selektoren) **und** `README.md` im **selben** Lauf → `phase = dokumentation` |
| 10| `phase == dokumentation` | Contract + Doku stehen | `spawn librarian` (Destillat) → `phase = uebergabe` |
| 11| `phase == uebergabe` | `modus == standalone` | Werk ist abgenommen (GATE 2 war die Abnahme) → `phase = fertig`; an CEO zurückmelden |
| 12| `phase == uebergabe` | `modus == zulieferer` | **Orchestrator schnürt selbst** das Übergabe-Paket: schreibt `<abteilungsOrdner>/HANDOVER.md` (Pfade zu `tokens/`, `design-decisions.md`/DOM-Contract, `assets/`, Styleguide-`index.html` für Development) — reines **Manifest**, kein Spawn. → `phase = fertig`; an CEO zurückmelden — **CEO** reicht das Werk an Development weiter |

## Gestaltungs-Schleifen (kundengetrieben, Cap = 2 pro Gate)

Design-Iteration ist Geschmackssache und läuft über die **Gates**. Wenn Benedikt an GATE 1 oder
GATE 2 **nachkorrigiert** („mach's blauer, anderer Font"):

- Der Orchestrator erhöht `gestaltungsRunden.<gate>` und routet die Korrekturnotiz an den
  verantwortlichen Agenten (Richtung → `design-lead`; Mocks → `mockup-designer`).
- Die Phase wird erneut durchlaufen, danach wieder ins selbe Gate.
- **Cap = 2 pro Gate.** Nach der 2. Korrekturschleife ohne „passt" → **ESKALATION(Benedikt)**
  („wir sind bei Runde 2 — festzurren oder Auftrag anpassen?"). Kein endloses Kreisen.

## Harte Regeln (nicht verhandelbar)

- **Selbstvalidierung statt Prüf-Gate:** Der `system-builder` prüft seinen eigenen Output vor der
  Rückgabe (JSON valide, alle Komponenten konsumieren Tokens, Galerie rendert, jeder `data-testid`
  ist im HTML vorhanden, Kontrast-Absicht dokumentiert) und meldet es im Ergebnis. Es gibt **kein**
  nachgelagertes maschinelles Gate — findet er einen Fehler, behebt er ihn vor der Rückgabe.
- **Single-Writer:** Nur der Orchestrator schreibt `project-state.json` und die Handoffs.
- **Handoffs pro Phase:** Ein konsolidiertes Handoff je abgeschlossener Phase nach
  `handoffs/<ORDER-ID>/<phase>-handoff.md` (nicht pro Task) — bündelt alle Agenten der Phase.
- **Werk pro Abteilung:** Alle Artefakte landen unter `<abteilungsOrdner>` (= `<projektOrdner>/DesignSystem`).
- **Ansehbarkeit:** Der Styleguide/die Mocks müssen als **gerenderte `index.html`** vorliegen,
  die Benedikt im Browser öffnet. An GATE 2 gibt der Orchestrator den konkreten Pfad
  (`<abteilungsOrdner>/index.html`) zurück — kein HTML-Quelltext zur Freigabe.
- **Auftrags-Triage (Right-Sizing):** Der Orchestrator spawnt in System-Bau **nur**
  `benötigteSpezialisten`. Beispiel „schlankes System ohne generierte Bilder":
  `benötigteSpezialisten = [system-builder]` → `brand-designer` und `image-producer` laufen **gar
  nicht**. `design-lead`, `documentation`, `librarian` laufen immer (auftragsunabhängig nötig).
  `design-scout` läuft **einmal in `init`**, aber **nur wenn** ein Konkurrenz-Kontext
  (Marktanalyse) vorliegt — sonst übersprungen (Zeile 0/0b). `image-producer` läuft **einmal nach
  GATE 1** (Zeile 3), aber **nur wenn** `bildgenerierungNötig == true` und er in
  `benötigteSpezialisten` steht — sonst gar nicht (Webtools/Dashboards/Extensions brauchen keine
  generierten Bilder; `rules/bildgenerierung.md`).
- **Spawn-Sparsamkeit (ein Lauf je Agent):** `design-lead`, `system-builder` und `documentation`
  laufen **je genau einmal** — `design-lead` bündelt Brief + Triage + (falls nötig) Richtung+Sample,
  `system-builder` bündelt Tokens + Referenz-Komponenten, `documentation` bündelt
  `design-decisions.md` + `README.md`. `brand-designer` gehört **nur** dann in
  `benötigteSpezialisten`, wenn neue Logo/Icon/Illustration-Assets ein echtes Deliverable sind
  (Default: **nicht**). Das Übergabe-Paket (`HANDOVER.md`, nur `modus == zulieferer`) ist ein
  reines Pfad-**Manifest** — das schreibt der **Orchestrator selbst**, **kein** `release`-Spawn.
- **Ownership:** DesignSystem **besitzt** den DOM-Contract in `design-decisions.md`. Bei
  verketteten Aufträgen erbt Development ihn **read-only** (siehe Development `static-site.md`).
- **Bindender Design-Vertrag:** `docs/richtung.md` (vom `design-lead`) ist nicht bloß Inspiration,
  sondern **Vertrag** — Designthese, **Signature-Element**, **Default-Sperrliste** und die vier
  **Abnahmekriterien** (Gates). `mockup-designer` und `system-builder` **erben ihn und sind an
  ihn gebunden**: Signature muss tragen, Sperrliste gilt wortwörtlich, und sie prüfen ihren
  **eigenen** Output gegen Austauschbarkeits- + Removal-Test. So überlebt die Anti-Generik-Disziplin
  den Bau-Schritt; „sieht generisch aus" ist damit nicht allein Sache des subjektiven GATE 2.

## Gate- & Eskalations-Protokoll (Rückgabe & Wiederaufnahme)

Ein Subagent kann Benedikt nicht interaktiv fragen und dabei pausieren. Ein Gate ist deshalb
**kein Inline-Halt**, sondern ein **sauberer Rücksprung** an den Aufrufer (CEO / oberste Session).

**Anhalten (Orchestrator, wenn die Tabelle ein `GATE` oder `ESKALATION` erreicht):**
1. Alle bis dahin offenen Agenten-Ergebnisse in State + Handoffs schreiben.
2. `phase` auf die abgeschlossene Phase stehen lassen; `gates.<name> = "ausstehend"` setzen.
3. `wartetAuf = "gate:<name>"` (bzw. `"eskalation"`) im State setzen.
4. Einen strukturierten Block zurückgeben und **den Lauf beenden** (nicht weiterspawnen):
   ```
   ## ERGEBNIS
   - STATUS: gate_offen | eskalation
   - GATE: richtung | freigabe                          (bei gate_offen)
   - VORLAGE: <Artefaktpfade — bei GATE 2 die gerenderte index.html>
   - ENTSCHEIDUNG-NÖTIG: <die konkrete Frage an Benedikt>
   - GRUND: <bei eskalation: 2× Gestaltungs-Schleife ohne Freigabe, Bericht>
   ```

**Wiederaufnehmen (Orchestrator wird mit der Entscheidung neu gestartet):**
Der Orchestrator liest zuerst `wartetAuf` aus dem State und wendet die Entscheidung an:
- **freigegeben** → `gates.<name> = "freigegeben"`, `wartetAuf = null`, weiter mit der Tabelle.
- **abgelehnt** → `gates.<name> = "abgelehnt"`; Lauf beenden und an CEO zurückmelden.
- **nachkorrigieren** → Korrekturnotiz an den verantwortlichen Agenten routen,
  `gestaltungsRunden.<gate>++`, Phase erneut durchlaufen, danach wieder ins Gate. Bei
  `gestaltungsRunden.<gate> == 2` ohne Freigabe → Eskalation.
