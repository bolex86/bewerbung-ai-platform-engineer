# Lokale Regel: HTML→PDF-Druckdokumente (@page CSS, ATS-Kompatibilität) — Destillat ORDER-013

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus den Phasen
richtung, mocks, systembau von ORDER-013 (Librarian-Destillat — nur verhaltensänderndes Wissen).

## 1. @page CSS-Kontext: var() wird nicht aufgelöst

**Problem:** CSS Custom Properties (`--farbe: #071B38`, `color: var(--farbe)`) funktionieren überall
— **ausser** in `@page` Selektoren. Browser ignorieren Variablen im Print-Kontext.

**Folge:** Ein `@page { color: var(--text) }` wird nicht angewendet; der Text bleibt schwarz oder
Standardfarbe.

**Lösung:**
```css
/* Token-JSON: --text: "#1A1A1A" */
/* Normale CSS: */
body { color: var(--text); } /* ✓ wirkt */

/* @page Kontext: */
@page {
  color: #1A1A1A; /* ✗ var(--text) würde nicht wirken */
  margin: 16mm 18mm 20mm 16mm;
}
```

Die `@page` Regeln bekommen **Hex-Fallback** — exakt wie die Tokens vorgeben, aber notgedrungen
inline.

**Fallstrick:** Ein Refactor in `tokens.json` (z.B. `--text` von `#1A1A1A` zu `#2A2A2A`) braucht
dann einen separaten @page-Hex-Update, sonst driftet die Druckausgabe. → **Drift-Check:** Beim
Bau vor Rückgabe: Tokens vs. @page Hex-Werte abgleichen.

## 2. Pixel-perfekt: PNG-Diff gegen Mocks ist die Wahrheit

**Prinzip:** Der `system-builder` baut HTML mit Print-CSS, rendert es in Chrome (oder Playwright)
als PNG, und vergleicht **pixel-für-pixel** gegen den freigegebenen Mock-Screenshot.

**Workflow:**
```bash
# Nach Tokens-Umbau oder CSS-Change:
playwright screenshot cv-en.html --full-page => cv-en-NEW.png
diff cv-en-NEW.png cv-en-MOCK.png => 0 Bytes Diff = grün
```

**Nutzen:** Wenn der PNG-Diff leer ist, hat der Bau **garantiert** die Richtung eingehalten. Keine
visuellen Überraschungen, kein manueller Pixel-Count.

**Fallstricke:**
- Chrome-Render ist plattformabhängig (Schrift-Rendering auf Win vs. Mac → leichte Unterschiede).
  Alle Screenshots auf **derselben Maschine** erstellen.
- @page-Ränder in CSS (`margin`) müssen exakt wie im Mock (z.B. `16/18/20/16 mm`), sonst Diff rot.

## 3. ATS-Kompatibilität: Textextraktion + Fallstricke

**Kontext:** Bewerbungsdokumente werden oft in ATS-Systeme (Applicant Tracking) hochgeladen; diese
extrahieren Text per PDF-Parsing, nicht visuell.

**Bekannte Fallstricke:**

- **@page-Footer vor Text:** Chrome-PDF rendert Footer-Text (z.B. `@page { @bottom-center { content: "..."; } }`)
  in der Textextraktion **vor** dem Seitennamen. Das ist nicht ideal, aber ATS-unkritisch —
  dokumentiere es explizit, damit nicht später Angst entsteht („ist der Text verdreht?").

- **Telefon-Formatierung:** Nummern mit `&nbsp;` zwischen Ziffern (`+41&nbsp;44&nbsp;…`) bleiben
  in Textextraktion korrekt lesbar. Ohne Leerzeichen-Entitäten kann die Nummer kompakt wirken.

- **Tabellen:** Sind die CV-Matrix als `<table>` aufgebaut, extrahieren ATS-Systeme die Zellen in
  Reihenfolge (Spalte 1, dann Spalte 2 …). Das ist ok, solange die semantische Reihenfolge stimmt.

## 4. Mehrsprachigkeit: Separate HTML-Dateien, gleiche Tokens

**Muster (ORDER-013):** Ein Projekt mit CV in EN und DE hat **zwei getrennte HTML-Dateien**
(`cv-en.html`, `cv-de.html`), aber **eine gemeinsame `tokens.json`** (Farben, Schriften, Ränder).

- **Warum:** Copy ist sprachspezifisch (andere Überschriften, Inhalte), Layout ist identisch.
- **Tokens:** Alle Dateien konsumieren die gleichen Farbwerte, Schrift-Familienamen, Abstände aus
  `tokens.css`.
- **Prüfung:** PNG-Diff für beide Sprachen einzeln durchführen; beide müssen pixel-gleich wie ihre
  Mocks sein.
- **Dateistruktur:**
  ```
  src/
    tokens/
      tokens.json
      tokens.css
    cv-en.html
    cv-de.html
    letter-en.html
    print.css
  ```

## 5. Font-Einbettung: Self-hosted woff2 + OFL

**Anforderung:** Browser-Extension und Print-PDF brauchen **offline** verfügbare Schriften; keine
WebFont-CDN.

**Lösung:**
- Schrift-Dateien (`.woff2`) liegen lokal in `assets/fonts/`.
- CSS `@font-face` verweist lokal → `font-url('./assets/fonts/SourceSerif4-Regular.woff2')`.
- Lizenzen: OFL (`Open Font License`) erlaubt Einbettung; dokumentiere sie im README.

**Print-Kontext:** Das eingebettete Font wird auch in `@page` verwendet → muss lokal verfügbar sein
(externe Fonts in @page können fehlschlagen).

## 6. Foto-Anforderung für Print

**Regel:** Ist eine Person zu fotografieren (CV-Portrait, Bewerbungsbild), **Mindestauflösung ≥600×800 px**,
um Druckqualität zu gewährleisten.

- A4 mit Foto 30×40 mm → Druck-DPI ≥ 150 ist üblich.
- 600×800 px ist konservativ für diese Grösse.
- Fallback: Platzhalter-Box mit Palette-Farbe, wenn Foto nicht verfügbar.

## 7. Contract-Dokumentation für @page + Slots

`design-decisions.md` muss folgende zusätzliche Sections haben (über die Standard-§7 hinaus):

### @page Rules (nicht in testid-Tabelle)
```markdown
## 9.4 @page CSS-Regeln (Print-Kontext)

| Regel | Eigenschaft | Wert | Grund |
|-------|-------------|----|----|
| @page | margin | 16/18/20/16 mm | DIN A4, Rand-Vorgabe |
| @page | color | #1A1A1A | Text-Farbe (var-Fallback) |
| @page::first | margin-bottom | 40mm | Seitennummer-Platz |
```

### Slots für mehrsprachige Copy
```markdown
## 9.5 Sprach-Slots (mehrsprachig)

| Slot | Type | Sprachen | Länge |
|------|------|----------|--------|
| cv-title | Text | EN/DE | 60 Zeichen |
| cv-subtitle | Text | EN/DE | 100 Zeichen |
| matrix | HTML table | EN/DE | 10–12 Zeilen |
```

## 8. Zusammenfassung für ORDER-013

**Ist-Stand:** CV + Letter in EN/DE, Tokens pixelneutral, @page Hex-Fallback dokumentiert, PNG-Diff
gegen Mocks 0, ATS-kompatibel (Footer ok, Telefon mit &nbsp;), Fonts self-hosted.

**Für zukünftige Print-Dokumente:** Diese Fallstricke (var() in @page, PNG-Diff-Prüfung, ATS-Text,
Multi-Language) gehören zum Standard.
