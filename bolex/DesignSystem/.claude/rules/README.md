# DesignSystem — lokale Regeln

Diese Abteilung **erbt** die globalen Regeln aus dem Root, in zwei Sorten (beide laden **nicht** auto):
- **Werk-Standards** — `../../../.claude/standards/` (`coding`, `testing`, `security`): der
  Orchestrator reicht den relevanten Standard gezielt an den Bau-Agenten weiter, für den er zählt.
- **Prozess/Governance** — `../../../.claude/process/` (`orchestrierung`, `architecture`,
  `documentation`, `produktidee`): der Orchestrator zieht daraus gezielt, was der Ablauf braucht.

Lokale Regeln hier **ergänzen** die globalen, überschreiben sie aber nie. Sie entstehen beim
Arbeiten via `librarian`-Destillat.

## Verbindliche Bezugsregeln (Kernstoff dieser Abteilung)

- **Kontrast / WCAG AA:** `Development/.claude/rules/design-tokens.md` — vor jeder Design-Freigabe
  Pflicht-Kontrast-Check; warme Akzente verfehlen oft 4,5:1. DesignSystem ist der **Eigner** von
  Design-Tokens; der `system-builder` dokumentiert die Kontrast-Absicht und validiert sie selbst.
  - **Konkretisierung (aus ORDER-002-SZ):** Kontrast-Absicht mit **konkreten Zielwerten**
    (z.B. Ink 15:1, Text ~5:1) **früh dokumentieren** — besonders kritisch bei zwei Themes
    parallel (hell + dunkel muss je unabhängig bestehen). Spart Rework-Schleifen am maschinellen
    Gate.
- **Statische Ansehbarkeit:** `Development/.claude/rules/static-site.md` — DOM-Contract als
  `data-testid`, No-op-Build ehrlich Exit 0, html-validate + Playwright-Smoke. DesignSystem
  **definiert** den DOM-Contract, Development erbt ihn read-only.

## Lokale Regeln (Destillate aus Aufträgen)

- **bildgenerierung.md** — Wann Bilder generiert werden, wie sie eingefroren werden, wer sie konsumiert (IMAGE-PRODUCER, DESIGNER).
- **contract-additive.md** — Additive Contract-Erweiterung: neue Selektoren dokumentieren, ohne Drift zu schaffen.
- **css-bau-lektionen.md** — Grid `minmax(0, 1fr)`, deutsche Wörter `overflow-wrap: anywhere`, `img height: auto`.
- **dark-mode.md** — Dark ist Token-Variante (kein DOM-Duplizierung), beide Themes müssen je WCAG AA bestehen.
- **druckdokumente-html-pdf.md** — HTML→PDF @page CSS (var() nicht aufgelöst), Pixel-Diff gegen Mocks, ATS-Kompatibilität.
- **extension-csp.md** — Browser-Extensions: CSP-Kontext, System-Fonts, Inline-SVG, kein Web-Font-CDN.
- **ist-analyse-vor-richtung.md** — Bestandsprodukte: Ist-Screenshot + Analyse vor Richtungsentwurf.
- **mock-referenz-einfrierung.md** — Mock ist eingefrorener Vertrag; Bau ändert Layout nicht, nur Selektoren/Copy/Bilder.
- **standalone-landingpage.md** — Einzelne HTML-Seite: Tokens extrahieren, nicht in `src/` refactorn.
- **verifikation-html.md** — Referenz-HTML muss `html-validate:recommended` bestehen (DOCTYPE, void-style, no-inline-style).
