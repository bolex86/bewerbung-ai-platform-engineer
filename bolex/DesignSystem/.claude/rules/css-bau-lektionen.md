# Lokale Regel: CSS-Bau-Lektionen (Destillat ORDER-007-DS)

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus den
Phasen mocks und richtung von ORDER-007 (Librarian-Destillat — nur
verhaltensänderndes Wissen).

## 1. Grid-Container mit `minmax(0, 1fr)` für schrumpfbare Spalten

**Problem:** Ein Grid-Container ohne explizite `grid-template-columns` (nur `1fr`) sizt seine Spur
nach Inhalt statt nach Containerbreite. Bei engen Viewports (≤320px) riss das Layout auf,
besonders bei Multi-Column-Splits (z.B. Login/Registrierungs-Formulare).

**Lösung:**
```css
.my-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); /* statt nur 1fr 1fr */
}
```

**Warum:** `minmax(0, 1fr)` erlaubt der Spalte, auf 0px zu schrumpfen, bevor sie überläuft.
Ohne `minmax(0, ...)` wächst die Spalte auf ihre implizite Mindestbreite (Textlänge, Image-Breite).

**Prüfung:** Bei Responsive-Tests (besonders 320px Viewport) auf horizontalen Overflow prüfen.

## 2. Lange deutsche Wörter mit `overflow-wrap: anywhere`

**Problem:** Ein langes zusammengesetztes deutsches Wort ohne Leerstelle (z.B.
„Einwanderungs-Checkliste") bricht bei `flex-wrap: wrap` nicht um, weil der Umbruch nur
zwischen Flex-Items greift, nicht innerhalb eines einzelnen Wortes.

**Lösung:**
```css
.ziel { /* oder generell auf text-Container */
  overflow-wrap: anywhere;
}
```

**Warum:** `overflow-wrap: anywhere` erlaubt den Umbruch an beliebigen Punkt im Wort,
wenn Platz fehlt (nicht ideal, aber besser als Overflow bei Deutschen Nomen).

**Alternative (besser UX, wenn möglich):** Leerstellen in die Vorlage (z.B. „Einwanderungs-
Checkliste" statt „Einwanderungs-Checkliste" — aber das ist eine Inhalt-Entscheidung, nicht Design).

**Prüfung:** Bei 320px Viewport auf Umbruch/Overflow prüfen; besonders kritisch bei Labels,
Tabellenzeilen, Listennamen.

## 3. `img` mit gesetzten `width`/`height`: `height: auto` erzwingen

**Problem:** Das CSS-Property `aspect-ratio` wird vom HTML-Attribut `height` überstimmt.
Eine `<img width="800" height="400">` mit `aspect-ratio: 2/1` in CSS lädt mit der
`height`-Dimension statt der gewollten Ratio — kann zu 2967px Höhe führen.

**Lösung:**
```css
img {
  height: auto; /* überschreibt height-Attribut */
}
```

oder expliziter für spezifische Bilder:
```css
.hero-image {
  width: 100%;
  height: auto; /* wichtig wenn width/height-Attribute gesetzt sind */
  aspect-ratio: 16 / 9;
}
```

**Warum:** `height: auto` ist eine Pflicht-Reset, sobald `width` oder `height` als HTML-Attribute
gesetzt sind. Das verhindert, dass `aspect-ratio` oder `width: 100%` von legacy
Dimensionsattributen überstimmt werden.

**Prüfung:** Bilder in der Galerie mit Playwright prüfen; die errechnete Höhe muss der
gewollten Ratio entsprechen, nicht dem `height`-Attribut.

## Zusammenfassung für den Bau

Bevor eine Referenz-HTML/`src/` als grün validiert wird (Playwright-Verifikation, `html-validate`):
1. Grid-Layouts auf `minmax(0, 1fr)` überprüfen (besonders bei Responsive ≤320px).
2. Deutsche Texte auf `overflow-wrap: anywhere` überprüfen (oder manuell auf Umbruch testen).
3. Alle `<img>` mit `width`/`height`-Attributen: `img { height: auto }` in der Stylesheet gesetzt?

→ Diese drei Checks helfen, bekannte CSS-Fallstricke im Bau zu fangen, bevor sie als Bugs
an die Verifikation gelangen.
