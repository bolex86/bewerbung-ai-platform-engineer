# Marketing — Architektur der Abteilung
Version: 1.0 · Stand: 2026-08-05

Abgeleitet vom Development-Referenzmuster (`../../.claude/ARCHITECTURE.md`), dem
DesignSystem-Muster (`../../DesignSystem/.claude/ARCHITECTURE.md`) und den globalen `rules/`.
Diese Notiz hält die **sieben durchgegrillten Entscheidungen** fest, die Marketing von seinen
Nachbarn unterscheiden.

## Rolle

Marketing ist eine **eigenständige Fachabteilung**: ein Team aus Agenten mit eigenem
Orchestrator, das Marketing-Aufträge von der Positionierung bis zur einsatzfertigen Copy
durchführt. Es **besitzt die verbale Ebene** (Positionierung, Messaging, Voice & Tone, Copy,
Go-to-Market); die Marken-Stimmung (Mood) erbt es von DesignSystem read-only, plattform-native
Social-Posts überlässt es SocialMedia.

## Entscheidungslog

| # | Ast | Entscheidung |
|---|-----|--------------|
| 1 | **Natur** | **Eigenständige Abteilung** nach dem Dev-/DesignSystem-Muster. Kern: vermarktet **das Auftragsprodukt** (die KI-Kurse-Landingpage, das Tool X). BOLEX-Selbstvermarktung fällt als Spezialfall raus. `modus`-Schalter (`standalone` / `zulieferer`) hält die Standalone-Tür offen — vom CEO gesetzt. |
| 2 | **Deliverable** | **Kanal-agnostisch:** `messaging-decisions.md` als **bindender Vertrag** (Positionierung, Zielgruppe/Persona, Kernbotschaft, Voice & Tone, Value Props, Beweispunkte, **Slot-Contract**) + `copy/` (einsatzfertige Texte an den DOM-Slots) + `gtm-plan.md` (Kanäle, Funnel, KPIs) + gerenderte **Copy-Vorschau `index.html`** (das, was Benedikt am Gate freigibt). Löst den Kanal-Timing-Konflikt: Marketing läuft, bevor der Kanal (Instagram? Newsletter?) fixiert ist — analog zu DesignSystem stack-agnostisch. |
| 3 | **Verkettung** | **Der CEO verkettet.** Standard-Reihenfolge `DesignSystem → Marketing → Development`. Marketing konsumiert DesignSystems Marken-Ton **read-only**, liefert `copy/` (an DOM-Slots) an Development und den `messaging-decisions.md`-Vertrag an SocialMedia. Keine Abteilung ruft die andere (Nesting-Limit, Firmen-Entscheidung 5). Fehlt Input → **Eskalation an CEO**, kein Cross-Department-Call. |
| 4 | **Qualität** | **Selbstvalidierung der Bau-Agenten + Kunden-Gate; kein Auditor, kein maschinelles Gate (seit 2026-08-15).** Die Bau-Agenten (`copywriter`/`documentation`/`preview-builder`) prüfen Slot-Contract/Schema/Länge selbst und beheben Fehler vor der Rückgabe. Subjektiv (Positionierung, Überzeugungskraft, Ton) trägt ausschließlich das **Kunden-Gate**. |
| 5 | **Prozess** | **5 Phasen** (Strategie · Produktion · Contract · Destillat · Übergabe), **1 Gate**: **Strategie-Richtung** (billig, früh, per Triage skippbar). **Kein Copy-Freigabe-Gate** — die fertige, verifizierte Copy (bei standalone inkl. gerenderter `index.html`) geht ohne Pipeline-Halt an Benedikt/CEO zurück; bei zulieferer ist die Übergabe der Trigger. Bewusst gestrichen, um Doppelläufe (zwei Opus-/Copy-/Preview-Spawns) und den Gate-Roundtrip einzusparen. |
| 6 | **Kader** | **6 Agenten + optionaler `markt-scout`:** `marketing` (Orchestrator, Sonnet) · `marketing-lead` (**Opus**, ungesplittet: Brief+Strategie+Messaging+Triage sind **ein** Lauf, **ein** strategischer Gedankengang) · `copywriter` · `gtm-planner` · `preview-builder` · `documentation` (schreibt auch das `HANDOVER.md`-Übergabepaket) · `librarian` · `markt-scout` (**Haiku**, optional, `WebSearch` — Wettbewerbs-Positionierung, läuft **vor** dem Lead bei `marktRecherche == true`). **Kein Auditor** (Bau-Agenten validieren selbst), **kein Brand-Agent** (Marke gehört DesignSystem), **kein eigener `release`-Agent** (in `documentation` gefaltet — es war nur eine Pfad-Liste). |
| 7 | **Ownership-Naht** | **Naht A (Marke):** DesignSystem besitzt Mood; **Marketing besitzt Voice & Tone** (verbal). **Naht B (Content):** Marketing besitzt Messaging-Vertrag, GTM, produkt-gebundene Copy inkl. **Paid-Ad-Copy**; **SocialMedia** besitzt kanal-native organische Posts + Publishing (erbt den Vertrag read-only). Development erbt `copy/` read-only, füllt Slots, textet nie selbst. |

## Bewusste Abweichungen vom DesignSystem-Muster

- **`marketing-lead` ist nicht gesplittet** (bei Development: `product-manager` + `architect`) —
  genau wie `design-lead`. „Wen sprechen wir an (Zielgruppe/Positionierung)" und „welche Botschaft
  trifft das (Messaging/Voice)" sind **derselbe strategische Kopf im selben Gedankengang**. Ein
  künstlicher Schnitt erzeugte nur ein erkenntnisleeres Handoff.
- **`gtm-planner` ist dagegen abgetrennt** — Kanal-Taktik (Funnel, KPIs, Reihenfolge) ist ein
  *anderer* Kopf als Botschaft. Analog dazu, dass DesignSystem den `system-builder` (Bau)
  vom `design-lead` (Richtung) trennt.
- **Kein Brand-Bereich** — Marketing hat keinen Brand-Designer; die Marke gehört DesignSystem.
  Damit ist der Kader schlanker als DesignSystem (kein Logo/Icon/Asset-Strang).
- **Optionaler `markt-scout`** (Haiku, Websuche) — läuft vor dem `marketing-lead`, wenn
  `marktRecherche == true`, und liefert quellenbelegte Wettbewerbs-**Positionierung** (wie andere
  kommunizieren + Lücken) → der Opus-Lead schärft die Differenzierung daran, statt im luftleeren
  Raum zu positionieren. **Signal, nicht Marktzahl** (keine erfundenen Marktgrößen); die
  nichtdeterministische Suche wird per Quelle + Datum auditierbar gehalten. Kapselt das Web auf
  Haiku, hält den Opus-Lead klein — analog zu SocialMedias `trend-scout`.
- **Kein Verifikations-Agent, Selbstvalidierung statt Gate (seit 2026-08-15):** Marketing-Output
  ist mehr Geschmack, weniger Maschine. Prüfbar sind nur **Slot-Contract, Schema, Länge** — die
  prüfen die Bau-Agenten selbst und beheben Fehler vor der Rückgabe; es gibt keinen `marketing-auditor`
  und kein maschinelles Prüf-Gate mehr. Faktentreue und rechtliche Zulässigkeit liegen **bewusst**
  vollständig auf dem Kunden-Gate (siehe offener Punkt unten). Kein Readability-Score als Pseudo-Grün.

## Offener Punkt (bewusst vertagt)

- **Faktentreue / Compliance ist kein maschinelles Gate.** Ein Claims-Beleg-Check (jede Behauptung
  referenziert einen Beweispunkt) und ein Compliance-Lint (UWG: unbelegte Superlative, „garantiert")
  wurden erwogen und **bewusst herausgenommen** — sie liegen auf Benedikts Blick am Kunden-Gate.
  Der Claims-Check bleibt ein optionaler Selbstcheck (Kür) des `documentation`/`copywriter`, ohne
  die Architektur zu ändern.

## Was Marketing mit den anderen Abteilungen teilt (unverändert)

Single-Writer-State · Gate = Rücksprung (kein Inline-Halt) · deklarative State-Machine als MD ·
Handoff pro Phase · Destillat am Projektende · Modellstrategie (Opus/Sonnet/Haiku) ·
Selbstvalidierung durch den Bau-Agenten · Werk pro Abteilung unter `<projektOrdner>/Marketing`.
