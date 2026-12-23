# Schema: project-state.json (SocialMedia)

Die **einzige Quelle der Wahrheit** für einen SocialMedia-Auftrag. **Nur der Orchestrator
schreibt.** Agenten lesen nur. Aufgebaut wie das Development-/Marketing-Schema, mit
social-spezifischen Feldern.

## State-Disziplin: Fakten, keine Prosa
Der Orchestrator liest diese Datei bei **jedem** Schritt — jedes Zeichen kostet also mehrfach.
Halte sie **knapp und faktisch**: Pfade, Exit-Codes, Status, Zahlen (Ideen/Posts/Runden). **Keine**
Begründungs-Sätze, keine Erzähl-Prosa. Rationale gehört ins Phasen-Handoff, nicht in den State.

## Felder

| Feld | Typ | Bedeutung |
|------|-----|-----------|
| `projekt` | string | Projektname |
| `projektOrdner` | string | Pfad zum Auftragsordner, z. B. `projects/ORDER-003-<slug>`. Enthält je Abteilung einen Unterordner |
| `abteilungsOrdner` | string | Werk-Wurzel dieser Abteilung: `<projektOrdner>/SocialMedia`. Wird jedem Spezialisten injiziert; alle `<abteilungsOrdner>/…`-Pfade lösen sich hierauf auf |
| `workflow` | string | aktiver Workflow (`social-factory`) |
| `phase` | string | `init` · `ideen` · `produktion` · `verifikation` · `destillat` · `uebergabe` · `fertig` |
| `modus` | string | `standalone` (rohes Thema, Richtung selbst abgeleitet) · `zulieferer` (Marketing lief vor, erbt `messaging-decisions.md` read-only) — vom CEO gesetzt |
| `trendRecherche` | boolean | Optionaler Rechercheschritt: `true` → `trend-scout` läuft bei `init` **vor** dem `content-lead` und schreibt `docs/trends.md` (quellenbelegte Trend-Signale); `false` → übersprungen. Vom CEO/Auftrag gesetzt (Default `true`; bei Mini-/Offline-Aufträgen `false`) |
| `ideenGateNötig` | boolean | Triage (vom `content-lead` gesetzt): `true` → GATE 1 (Ideen-Gate) läuft; `false` → Mini-Auftrag (z. B. „3 Tweets"), Gate übersprungen |
| `benötigteKanäle` | array | Triage: Kanäle aus `platform-constraints.json`, die bespielt werden (z. B. `["linkedin","x"]`) |
| `benötigteSpezialisten` | array | Triage: Teilmenge von `documentation`/`librarian`. Mini-Auftrag → `[]` (nur `posts.*`). `content-lead`/`content-creator`/`content-auditor` laufen immer |
| `gestaltungsRunden` | object | `{ ideen: number }` — Zähler der Kunden-Korrekturschleifen am Ideen-Gate. Cap = **2**; danach Eskalation an Benedikt |
| `abgeschlosseneAgenten` | array | Agenten, die in dieser Phase fertig sind |
| `laufendeAgenten` | array | aktuell gespawnte Agenten |
| `retries` | number | Rework-Zähler für **maschinelle** Prüf-Fehler am verantwortlichen Agenten; Cap = 2 |
| `tests` | object | `{ status: "grün"\|"rot"\|"unbekannt", befehl, exitCodes, exitCode, laufNr, log }` — die **maschinelle** Prüfkette (Schema + Kanal + Constraint(weighted) + Ideen-Ref); `log` = Pfad zum Verifikations-Log, `laufNr` pro Lauf hochgezählt |
| `gates` | object | `{ ideen: "ausstehend"\|"freigegeben"\|"abgelehnt"\|"übersprungen" }` — genau **ein** Gate |
| `wartetAuf` | string\|null | `null` im Normallauf; `"gate:ideen"` oder `"eskalation"`, wenn der Orchestrator angehalten und an den Aufrufer zurückgegeben hat. Beim nächsten Aufruf sein erstes Lesesignal für die Wiederaufnahme |
| `eskalationen` | array | offene Eskalationen an Benedikt |

## Unterschiede zum Marketing-Schema (bewusst)

- **Kein `build`-/`assets`-Objekt** (wie Marketing): reine Datei-Prüfung, lebt in `tests`.
- **Nur ein Gate** (`ideen`) — kein Content-Freigabe-Gate, **kein Release-Gate** (kein Publishing).
- **Kein Slot-Contract, kein `HANDOVER`:** SocialMedia ist terminal, produziert keinen Vertrag.
- **`benötigteKanäle`** ist social-spezifisch (welche Kanäle bespielt werden); `benötigteSpezialisten`
  betrifft nur `documentation`/`librarian` (die Produktion hat nur einen Agenten: `content-creator`).
- **`modus`** vom CEO gesetzt; steuert den Input-Zweig des `content-lead` (Vertrag vs. selbst ableiten),
  **nicht** einen Downstream-Handover.
