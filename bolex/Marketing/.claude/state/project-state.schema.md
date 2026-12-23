# Schema: project-state.json (Marketing)

Die **einzige Quelle der Wahrheit** für einen Marketing-Auftrag. **Nur der Orchestrator
schreibt.** Agenten lesen nur. Aufgebaut wie das Development-/DesignSystem-Schema, mit
marketing-spezifischen Feldern.

## State-Disziplin: Fakten, keine Prosa
Der Orchestrator liest diese Datei bei **jedem** Schritt — jedes Zeichen kostet also mehrfach.
Halte sie **knapp und faktisch**: Pfade, Exit-Codes, Status, Zahlen (Slots/Runden). **Keine**
Begründungs-Sätze, keine Erzähl-Prosa, kein „warum" — Rationale gehört ins Phasen-Handoff, nicht
in den State. Felder außerhalb der Tabelle unten sind kein Freibrief für Fließtext.

## Felder

| Feld | Typ | Bedeutung |
|------|-----|-----------|
| `projekt` | string | Projektname |
| `projektOrdner` | string | Pfad zum Auftragsordner, z. B. `projects/ORDER-002-<slug>`. Enthält je Abteilung einen Unterordner |
| `abteilungsOrdner` | string | Werk-Wurzel dieser Abteilung: `<projektOrdner>/Marketing`. Wird jedem Spezialisten injiziert; alle `<abteilungsOrdner>/…`-Pfade lösen sich hierauf auf |
| `workflow` | string | aktiver Workflow (`marketing-factory`) |
| `phase` | string | `init` · `strategie` · `produktion` · `contract` · `destillat` · `uebergabe` · `fertig` |
| `modus` | string | `standalone` (Marketing ist das Werk) · `zulieferer` (verkettet vor Development/SocialMedia) — vom CEO gesetzt, steuert die Übergabe-Phase |
| `marktRecherche` | boolean | Optionaler Rechercheschritt: `true` → `markt-scout` läuft bei `init` **vor** dem `marketing-lead` und schreibt `docs/marktanalyse.md` (wie der Wettbewerb positioniert + Lücken); `false` → übersprungen. Vom CEO/Auftrag gesetzt (Default `true`; bei Mini-/Offline-Aufträgen `false`) |
| `strategieGateNötig` | boolean | Triage (vom `marketing-lead` im Brief gesetzt): `true` → GATE 1 (Strategie-Richtung) läuft; `false` → für Mini-Aufträge (z. B. nur Betreffzeilen) übersprungen |
| `benötigteSpezialisten` | array | Triage (vom `marketing-lead` gesetzt): Teilmenge von `copywriter`/`gtm-planner`/`preview-builder`, die real etwas zu tun haben (z. B. „nur Copy" → kein `gtm-planner`) |
| `gestaltungsRunden` | object | `{ strategie: number }` — Zähler der Kunden-Korrekturschleifen am Strategie-Gate. Cap = **2**; nach der 2. Runde ohne „passt" → Eskalation an Benedikt |
| `abgeschlosseneAgenten` | array | Agenten, die in dieser Phase fertig sind |
| `laufendeAgenten` | array | aktuell gespawnte Agenten |
| `gates` | object | `{ strategie: "ausstehend"\|"freigegeben"\|"abgelehnt"\|"übersprungen" }` — genau **ein** Gate. `strategie` kann `übersprungen` sein (Triage bei Mini-Aufträgen) |
| `wartetAuf` | string\|null | `null` im Normallauf; `"gate:<name>"` oder `"eskalation"`, wenn der Orchestrator angehalten und an den Aufrufer zurückgegeben hat. Beim nächsten Aufruf sein erstes Lesesignal für die Wiederaufnahme |
| `eskalationen` | array | offene Eskalationen an Benedikt |

## Unterschiede zum DesignSystem-Schema (bewusst)

- **Kein `build`-Objekt:** Marketing produziert keinen Styleguide-Build.
- **Kein `tests`-Objekt, kein `retries`:** Es gibt kein maschinelles Prüf-Gate und keinen Auditor
  mehr (seit 2026-08-15). Slot-Contract/Schema/Länge prüfen die Bau-Agenten als Selbstvalidierung
  und beheben Fehler vor der Rückgabe.
- **Kein `assets`-Objekt:** Marketing hat keinen Brand-/Asset-Strang (Marke gehört DesignSystem).
- **Nur ein Gate** (`strategie`) — bewusst schlanker als DesignSystem/Development. **Kein
  Copy-Freigabe-Gate:** bei `standalone` geht das fertige, verifizierte Werk (inkl. gerenderter
  `index.html`) am Ende zur Kunden-Sicht an Benedikt; bei `zulieferer` ist die Übergabe der
  Trigger. Spart die Doppelläufe (zwei Opus-/Copy-/Preview-Spawns) und den Gate-Roundtrip.
- **`gestaltungsRunden`** (kundengetrieben, am Strategie-Gate, Cap 2) — der einzige Zähler;
  keinen maschinellen Rework-Zähler mehr (kein Auditor/Gate).
- **`modus`** vom CEO gesetzt; unterscheidet Standalone-Marketing von der Zulieferer-Verkettung.
