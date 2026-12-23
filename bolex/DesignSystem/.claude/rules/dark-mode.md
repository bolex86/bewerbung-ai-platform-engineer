# Lokale Regel: Dark-Mode als Token-Variante (Destillat ORDER-002-SZ)

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus den
Phasen brief, richtung, mocks, systembau, contract und verifikation von ORDER-002-SZ
(Librarian-Destillat — nur verhaltensänderndes Wissen).

## 1. Dark ist reine Token-/Style-Variante, keine DOM-Duplizierung

**Prinzip:** Dunkles Theme wird **nicht** durch zwei separate DOM-Strukturen realisiert.
Stattdessen: **ein** DOM, zwei **Token-Sets** (hell/dunkel), gesteuert via CSS-Custom-Properties
und `[data-theme]`-Attribut.

- **Implementierung:**
  - Token-JSON: zwei Kategorien `color` (hell, Default) und `colorDark` (dunkel)
  - Token-CSS: Custom Properties scopebar über `:root,[data-theme="light"]` und `[data-theme="dark"]`
    + `@media (prefers-color-scheme:dark)` Fallback für System-Preference
  - Komponenten-CSS: **ausschließlich** `var(--token)` konsumieren, nie Hex direkt
  - JavaScript-Toggle: Nutzer kann mit `<html data-theme="light">` / `<html data-theme="dark">` umschalten

- **Nutzen:** Beide Themes lassen sich in einer Referenz-Galerie nebeneinander zeigen
  (element-scopebar), ohne DOM zu duplizieren; Development schreibt einen Code-Pfad für beide
  Themes.

## 2. Jedes Theme muss unabhängig WCAG AA bestehen

**Zwang:** Kontrast-Absicht für beide Themes dokumentieren und real prüfen, **bevor** Design-Gate.

- Typische Falle: ein Akzent-Grün oder -Teal läuft in Hell-Mode mit 5:1, in Dunkel-Mode aber
  auf 3,2:1 ab.
- Kontrast-Check für beide Themes parallel durchrechnen (§ Kontrast-Dokumentation in README.md).
- Verifikations-Phase: beide Theme-Stacks prüfen (8 hell + 8 dunkel, je ≥ 4,5:1).

## 3. Dark-Entscheidungen treffen **nur im Token-Raum**

Keine neuen **visuellen** Entscheidungen für Dark (keine anderen Marker, Glyphen, Schatten).
Dark ist Farb-Variante + Helligkeit-Anpassung, sonst keine Struktur-Änderungen. Alles andere
(Icon, Layout, Typografie) bleibt identisch.

→ Der `system-builder` baut die Referenz-Galerie mit beiden Theme-Sektionen (`data-theme="light"` /
`"dark"`) — drei Zustands-Stages je Theme, insgesamt 2 Themes × 3 Zustände.
