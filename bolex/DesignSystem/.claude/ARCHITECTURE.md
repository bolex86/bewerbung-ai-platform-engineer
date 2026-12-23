# DesignSystem — Architektur der Abteilung
Version: 1.0 · Stand: 2026-08-05

Abgeleitet vom Development-Referenzmuster (`../../.claude/ARCHITECTURE.md`) und den globalen
`rules/`. Diese Notiz hält die **sieben durchgegrillten Entscheidungen** fest, die DesignSystem
von Development unterscheiden.

## Rolle

DesignSystem ist eine **eigenständige Fachabteilung**: ein Team aus Agenten mit eigenem
Orchestrator, das Design-Aufträge von Anfang bis Abnahme durchführt. Es **besitzt UI-Design**
(Tokens, Komponenten, DOM-Contract); der Development-Frontend-Agent konsumiert dessen Werk nur
lesend.

## Entscheidungslog

| # | Ast | Entscheidung |
|---|-----|--------------|
| 1 | **Natur** | **Eigenständige Abteilung** nach dem Dev-Muster — standalone bestellbar (*„nur ein Design für X"*) **und** dem Development vorschaltbar. Nicht bloß ein Development-Unterprogramm. |
| 2 | **Deliverable** | **Stack-agnostisch:** `tokens.json` + `tokens.css` (CSS Custom Properties) + Referenz-HTML/CSS-Galerie + Logos/SVG + **`design-decisions.md` als bindender Vertrag**. Der klickbare Styleguide (`index.html`) ist zugleich das, was der Kunde freigibt, und die Vorlage, die Development übersetzt. Löst den Stack-Timing-Konflikt: DesignSystem läuft, bevor der Stack gewählt ist. |
| 3 | **Verkettung** | **Der CEO verkettet.** Bei App+Design setzt der CEO `abteilungsReihenfolge: ["DesignSystem","Development"]` und reicht das Werk **per Datei** weiter. Keine Abteilung ruft die andere (hielte das Nesting-Limit aus Entscheidung 5 der Firmen-Architektur nicht). Fehlt Development später etwas → Eskalation an CEO, kein Cross-Department-Call. |
| 4 | **Qualität** | **Selbstvalidierung + Kunden-Gate** (seit 2026-08-15, kein Auditor mehr). Der `system-builder` prüft seinen eigenen Output (JSON valide, Tokens konsumiert, Galerie rendert, `data-testid` vorhanden, Kontrast-Absicht dokumentiert) und meldet es; subjektive Qualität (Ästhetik, Markenfit) trägt ausschließlich das **Kunden-Gate**. Kein maschinelles Prüf-Gate. |
| 5 | **Prozess** | **7 Phasen** (Brief · Richtung · Mocks · System-Bau · Contract · Doku+Destillat · Übergabe), **2 Gates**: **Richtung** (billig, früh, per Triage skippbar) + **Design-Freigabe** (nach Mocks, **vor** teurem System-Bau). Kein separates Release-Gate — bei standalone *ist* Gate 2 die Abnahme, bei zulieferer der Übergabe-Trigger. |
| 6 | **Kader** | **8 spawnbare Agenten:** `designsystem` (Orchestrator, Sonnet) · `design-scout` (**Haiku**, on-demand Vorschritt: Wettbewerber-Screenshots aus der Marktanalyse nach `research/shots/`) · `design-lead` (**Opus**, ungesplittet, **ein** Lauf — Art-Director: Kategorie-Audit → Konvention/Funktion trennen → Designthese → Gates → Brief+Triage+**bindende** Richtung+Sample sind ein kreativer Gedankengang) · `image-producer` (**Sonnet**, on-demand nach GATE 1: generiert die im Bildplan bestellten Bilder via Higgsfield-CLI nach `assets/generated/`) · `brand-designer` (on-demand) · `mockup-designer` · `system-builder` (**ein** Lauf: `tokens.*` + Referenz-Komponenten-Galerie + DOM-Contract-Rohbau, mit Selbstvalidierung — vereint die früheren `token-engineer` + `component-builder`, seit 2026-08-15) · `documentation` (**ein** Lauf: design-decisions.md + README) · `librarian`. **Kein** `accessibility-auditor`/Verifikations-Agent mehr (seit 2026-08-15: Selbstvalidierung im `system-builder`). Das Übergabe-Manifest (`HANDOVER.md`, zulieferer) schreibt der Orchestrator selbst — **kein** `release`-Agent. Schlanker als Development (kein Backend/DB/DevOps). |
| 7 | **Ownership-Naht** | **DesignSystem besitzt den DOM-Contract** in `design-decisions.md`. Development erbt ihn **read-only** und **adoptiert** ihn (Architect erfindet ihn nicht neu). Bei technisch unmöglichem Contract-Punkt eskaliert Development an den CEO, ändert nie selbst. Präzisiert in Development `static-site.md`. |

## Bewusste Abweichungen vom Development-Muster

- **`design-lead` ist nicht gesplittet** (bei Development: `product-manager` + `architect`).
  Bei Software sind Analyse und Architektur verschiedene Denkweisen; bei Design sind „wen spreche
  ich an" und „welche visuelle Sprache trifft das" derselbe kreative Kopf im selben Gedankengang.
  Ein künstlicher Schnitt erzeugte nur ein erkenntnisleeres Handoff.
- **Nur 2 Gates statt 3** — kein separates Release-Gate (siehe #5).
- **Gestaltungs-Schleifen (kundengetrieben):** Design-Iteration wird **pro Gate** gezählt
  (`gestaltungsRunden`), Cap = 2, dann Eskalation. Es gibt keinen maschinellen Rework-Cap mehr —
  der `system-builder` behebt Selbstvalidierungs-Fehler vor der Rückgabe (kein Prüf-Gate).
- **Ansehbarkeit erzwungen:** Freigabe heißt, Benedikt öffnet die **gerenderte** `index.html` —
  an GATE 2 liefert der Orchestrator diesen Pfad, nie HTML-Quelltext.
- **Generierte Bilder via Higgsfield-CLI (2026-08-09, auf CLI umgestellt 2026-08-15):** Spiegelbild des Scouts — der `design-scout`
  fotografiert fremde Seiten **rein**, der neue `image-producer` generiert eigene Produktbilder
  **raus** (`assets/generated/` + `manifest.json`). On-demand über die bestehende Triage
  (`bildgenerierungNötig` + Bildplan in `richtung.md`): Websites ja, Webtools/Dashboards/Extensions
  nein. Läuft **nach GATE 1** (Freigabe deckt Credits/externen Call), Bilder werden **eingefroren**
  (nicht deterministisch → einmal produzieren, dann nur Dateien konsumieren; Manifest = Prompt+Seed
  für Nachvollziehbarkeit). Fehlt der Higgsfield-Account, `STATUS: übersprungen` → `mockup-designer`
  baut Platzhalter, kein Blocker. Anbindung: `.claude/CLI-HIGGSFIELD.md`; Regel: `rules/bildgenerierung.md`.
- **Scout-vor-Lead + Art-Director-Lead (2026-08-08):** Vor dem Lead sammelt der `design-scout`
  (Haiku, on-demand) Wettbewerber-Screenshots aus der Marktanalyse nach `research/shots/`. Der
  `design-lead` arbeitet als **Art Director** (Kategorie-Audit → Konvention/Funktion trennen →
  Designthese → 4 Selbstkritik-Gates → **ein** Sample-Mock, Playwright-gerendert). Sein
  `richtung.md` ist ein **bindender Vertrag** (These, Signature, Sperrliste, Gates), an den
  `mockup-designer`/`system-builder` gebunden sind und den sie per Austauschbarkeits-/
  Removal-Test auf den eigenen Output prüfen — damit die Anti-Generik-Disziplin den Bau-Schritt
  überlebt, nicht nur im subjektiven GATE 2 hängt.

## Was DesignSystem mit Development teilt (unverändert)

Single-Writer-State · Gate = Rücksprung (kein Inline-Halt) · deklarative State-Machine als MD ·
Handoff pro Phase · Destillat am Projektende · Modellstrategie (Opus/Sonnet/Haiku) ·
Selbstvalidierung durch den Bau-Agenten statt Behauptung · Werk pro Abteilung unter `<projektOrdner>/DesignSystem`.
