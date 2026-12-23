# Lokale Regel: Mock als Referenz-Einfrierung — Bau ohne Layout-Änderung — Destillat ORDER-012

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus der
Mocks- und System-Bau-Phase von ORDER-012 (Librarian-Destillat — nur verhaltensänderndes Wissen).

## 1. Das Prinzip: Mock ist Vertrag, nicht Inspiration

**Kontext:** Nach GATE 2 (Benedikt freigegeben) wird der Mock (`index.html`, finalisiert) zum
**Referenz-Render** — die visuelle Wahrheit des Design-Contracts. Der `system-builder` übersetzt
diesen Mock in den Produktions-Stack (z.B. Blazor), **ohne** ihn neu zu layouten.

**Falsche Herangehensweise:** `system-builder` sieht den Mock als Inspiration und macht „Verbesserungen":
- Breakpoints verschieben
- Spacing/Gutter anpassen
- Stack-Ordnung mobil reorganisieren
- Container-Breiten dehnen

**Folge:** Der produktive Code sieht anders aus als der freigegebene Mock → GATE 2 wird umgangen,
Benedikts Freigabe war auf ein anderes Produkt.

## 2. Regel: Drei Arten von Änderungen beim Bau

### 2a. **Erlaubt: Selektoren, Bilder, Copy**
- **Selektoren:** Alle neuen testids (z.B. `a-satz`, `a-bildband-media`) werden im produktiven
  Code mit den **exakten gleichen Namen und Attribute-Struktur** gerendert, wie im Mock sichtbar.
  Bestehende testids bleiben **exakt** (kein Rename).
- **Bilder:** Verdrahten von `assets/generated/manifest.json` oder Bestandsbilder. Slot-Position,
  `object-fit`, `background-size` aus dem Mock kommen unverändert.
- **Copy:** In die definierten Slots einfügen (§9 in `design-decisions.md`). Jeder Slot ist eine
  **Einfügestelle**, nicht Anlass zu Umformulierung oder Strukturwechsel.

### 2b. **Nicht erlaubt: Layout-Änderungen**
- **Breakpoints:** Mobil/Tablet/Desktop-Grenzen (700 px, 1000 px) nicht verschieben.
- **Spalten:** Grid/Flex-Spuren (z.B. 5fr-7fr Split Desktop, 1-spaltig mobil) nicht reorganisieren.
- **Spacing:** Sektionsrhythmus (mobil 72 px, Desktop 112 px) nicht ändern; Gutter (20/32/48 px)
  nicht anpassen.
- **Stack-Ordnung:** Elemente, die im Mock-Render eine Reihenfolge haben (z.B. Kopf absolut über Hero),
  nicht reordern.
- **Radii, Shadow, Motion:** Alle `border-radius`, `box-shadow`, `transition` Werte aus dem CSS
  des Mocks übernehmen (oder Tokens, falls vorhanden). Nicht "optimieren".

### 2c. **Fallstricke: Scheinbar kleine Änderungen mit grossem Impact**
- **H-Werte verdrahten:** Ist der Hero mobil `max(580px, 86svh)` im Mock, nicht auf `100vh` ändern,
  auch wenn das "einfacher" aussieht. Der Mock ist die Wahrheit.
- **Responsive-Breakpoints im CSS:** Das `@media (max-width: 699px)` oder `(min-width: 1000px)`
  sind nicht Richtlinien, sondern Verträge. Keinen Mid-Breakpoint bei 800 px hinzufügen.
- **Inline-Styles:** Der Mock hat keine — nur CSS-Classes mit Tokens. Schreib im produktiven Code
  nicht `style="…"` (Validation würde das ablehnen; siehe `verifikation-html.md` §1).

## 3. Selbstcheck: Boxvergleich (Contract-vs-Referenz)

Bevor der `system-builder` die Änderungen zurückgibt, dieser Selbstcheck:

### 3a. **Selektoren prüfen**
```bash
# Alle testids aus design-decisions.md §7 im gerenderten src finden?
diff <(grep -o 'data-testid="[^"]*"' design-decisions.md | sort -u) \
     <(grep -o 'data-testid="[^"]*"' src/index.html | sort -u)
# Diff leer = ok
```

### 3b. **Rendering-Struktur prüfen (manuell oder Playwright-Smoke)**
- Öffne den produktiven Code in Chrome (oder Playwright-Screenshot).
- Vergleiche mit dem freigegebenen Mock-Render Pixel-für-Pixel:
  - Höhe der Hero-Sektion (mobil vs. Desktop)?
  - Foto-Fokus, Text-Position im Bildband?
  - Breite Preiskarten-Grid?
  - Spacing zischen Sektionen (nicht gerundet, sondern gemessen)?
  - Keine zusätzlichen Breakpoints?

### 3c. **Tokens konsumiert?**
- Alle Farben, Schriften, Abstände stammen aus `tokens/tokens.json` (Ordner erbt von ORDER-007)?
- Kein Hex-Wert direkt ins CSS (keine `#071B38` Strings)?

## 4. Wo der Produktions-Code **kann** anders aussehen

(= Nicht Breuch des Contracts, aber technische Umsetzung):

- **DOM-Struktur:** Mock hat z.B. `<section data-testid="a-weg"> <div> <img> </div> <div> <ol> </ol> </div> </section>`.
  Produktivcode kann umstrukturieren auf Komponenten (`<Weg> <EtappenMedia /> <EtappenRail /> </Weg>`),
  solange **testids gleich** und **visueller Output identisch**.
- **CSS-Architektur:** Mock hat Inline-`<style>`, Produktiv nutzt `landing.css` + Tokens. Solange
  Selektoren + Werte gleich: ok.
- **Sprache/Templating:** Mock ist HTML, Produktiv ist Blazor. Solange die **Render-Output identisch**:
  ok (prüfe mit Playwright-Screenshot).

## 5. Fallstrick: Benedikts Änderungen nach GATE 2

**Scenario:** Nach der Freigabe sagt Benedikt „Den Kontakt-Abschnitt hätte ich lieber kleiner." Das ist
**kein Grund**, den Contract zu ändern. Stattdessen:

- Es ist eine neue Änderung → braucht neue GATE (kein Umbau innerhalb des Spielraums).
- Falls akzeptiert: `richtung.md` aktualisieren, neuer Mock, neue `design-decisions.md`, dann Bau.
- Wenn **nicht** akzeptiert: aktueller Contract bleibt, Bau geht weiter unverändert.

Nie „schnell noch ein tweak" ohne Gate machen.

## 6. Konsolidierung mit `contract-additive.md`

Diese Regel **ergänzt** `contract-additive.md` (§3 Selbstcheck) mit einer expliziten Warnung vor
Layout-Änderungen. Beide Regeln gehören zusammen:

- `contract-additive.md`: Wie neue Selektoren duplizierungsfrei in den Contract kommen.
- `mock-referenz-einfrierung.md`: Der Contract wird nicht während des Baus geändert; Mock ist
  eingefrozen.

## 7. Zusammenfassung ORDER-012

**Ist-Stand:** Konzept A freigegeben, `index.html` als Referenz-Render, `design-decisions.md` §7
listet alle 22 neuen testids + Bildplan. Der `system-builder` übersetzt in Blazor:
- Testsids: alle `a-*` Präfixe in der neuen Rail, Bildband, Leistung, Kategorien, Schluss — exakt wie Mock.
- Bilder: aus Manifest verdrahten (Fotos oder Platzhalter), Fokus/Overlay aus Mock.
- Copy: Slots 1–N von Marketing füllen (Header, Sub, Eyebrow, CTA, Tafel-Text).
- Layout: Mock-Render ist visuell unverändert in Blazor (Breakpoints, Rhythmus, Spacing gleich).

**Nicht:** Preiskarten neu layouten, Mobile-Breakpoint „optimieren", FAQ-Akkordeon zu Tabs wechseln.

Der Mock ist der **eingefrorene Vertrag**. Er ist nicht besser oder schlechter — er ist **die Wahrheit**.
