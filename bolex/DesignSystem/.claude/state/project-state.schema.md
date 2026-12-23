# Schema: project-state.json (DesignSystem)

Die **einzige Quelle der Wahrheit** für einen DesignSystem-Auftrag. **Nur der Orchestrator
schreibt.** Agenten lesen nur. Aufgebaut wie das Development-Schema, mit design-spezifischen
Feldern.

## State-Disziplin: Fakten, keine Prosa
Der Orchestrator liest diese Datei bei **jedem** Schritt — jedes Zeichen kostet also mehrfach.
Halte sie **knapp und faktisch**: Pfade, Exit-Codes, Status, Zahlen (Selektoren/Runden). **Keine**
Begründungs-Sätze, keine Erzähl-Prosa, kein „warum" — Rationale gehört ins Phasen-Handoff, nicht
in den State. Felder außerhalb der Tabelle unten sind kein Freibrief für Fließtext.

## Felder

| Feld | Typ | Bedeutung |
|------|-----|-----------|
| `projekt` | string | Projektname |
| `projektOrdner` | string | Pfad zum Auftragsordner, z. B. `projects/ORDER-002-<slug>`. Enthält je Abteilung einen Unterordner |
| `abteilungsOrdner` | string | Werk-Wurzel dieser Abteilung: `<projektOrdner>/DesignSystem`. Wird jedem Spezialisten injiziert; alle `<abteilungsOrdner>/…`-Pfade lösen sich hierauf auf |
| `workflow` | string | aktiver Workflow (`design-factory`) |
| `phase` | string | `init` · `recherche` · `brief` · `richtung` · `mocks` · `systembau` · `contract` · `dokumentation` · `uebergabe` · `fertig`. In `init` läuft (falls Marktanalyse vorhanden) der `design-scout`; in `recherche` der `design-lead`. **Keine `verifikation`-Phase mehr** (seit 2026-08-15) |
| `modus` | string | `standalone` (Design ist das Werk) · `zulieferer` (verkettet vor Development) — vom CEO gesetzt, steuert die Übergabe-Phase |
| `richtungsGateNötig` | boolean | Triage (vom `design-lead` im Brief gesetzt): `true` → GATE 1 (Richtung) läuft; `false` → für Mini-Aufträge (nur Tokens) übersprungen |
| `bildgenerierungNötig` | boolean | Triage (vom `design-lead` gesetzt): `true` → nach GATE 1 läuft der `image-producer` (Higgsfield-CLI) gegen den Bildplan in `richtung.md`; Default `false` (Webtools/Dashboards/Extensions brauchen keine generierten Bilder). Siehe `rules/bildgenerierung.md` |
| `benötigteSpezialisten` | array | Triage (vom `design-lead` gesetzt): Teilmenge von `brand-designer`/`image-producer`/`mockup-designer`/`system-builder`, die real etwas zu tun haben (z. B. „schlankes System ohne Bilder" → kein `brand-designer`/`image-producer`). `image-producer` nur, wenn `bildgenerierungNötig == true` |
| `gestaltungsRunden` | object | `{ richtung: number, freigabe: number }` — Zähler der Kunden-Korrekturschleifen **pro Gate**. Cap = **2** je Gate; nach der 2. Runde ohne „passt" → Eskalation an Benedikt (nicht endlos kreisen) |
| `assets` | object | vom `design-lead`/`brand-designer` festgelegt: `{ logo, palette, typo, ... }` (Kurzüberblick, Details im Werk) |
| `abgeschlosseneAgenten` | array | Agenten, die in dieser Phase fertig sind |
| `laufendeAgenten` | array | aktuell gespawnte Agenten |
| `gates` | object | `{ richtung, freigabe: "ausstehend"\|"freigegeben"\|"abgelehnt"\|"übersprungen" }` — nur **zwei** Gates. `richtung` kann `übersprungen` sein (Triage) |
| `wartetAuf` | string\|null | `null` im Normallauf; `"gate:<name>"` oder `"eskalation"`, wenn der Orchestrator angehalten und an den Aufrufer zurückgegeben hat. Beim nächsten Aufruf sein erstes Lesesignal für die Wiederaufnahme |
| `eskalationen` | array | offene Eskalationen an Benedikt |

## Unterschiede zum Development-Schema (bewusst)

- **Zwei Gates** statt drei: `richtung` (billig/früh, triage-skippbar) + `freigabe` (nach Mocks,
  vor System-Bau). Kein separates Release-Gate — bei `modus: standalone` **ist** `freigabe` die
  Abnahme; bei `modus: zulieferer` ist `freigabe` der Übergabe-Trigger, und Development hat sein
  eigenes Release-Gate.
- **`gestaltungsRunden`** (kundengetrieben, pro Gate, Cap = 2): Design-Iteration läuft über die
  Gates. **Kein `build`/`tests`-Objekt und kein maschineller `retries`-Cap mehr** (seit 2026-08-15):
  es gibt keinen Auditor und kein Prüf-Gate — der `system-builder` validiert seinen Output selbst
  und behebt Fehler vor der Rückgabe.
- **`modus`**: unterscheidet Standalone-Design von der Zulieferer-Verkettung. Vom CEO gesetzt.
