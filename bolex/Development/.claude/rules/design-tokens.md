# Lokale Regel: Design-Tokens & WCAG-AA Kontrast

Appliziert auf alle Projekte mit Design-Tokens in CSS (`:root` Custom Properties oder Sass-Variablen).

## Kontrast-Anforderung

**Vor Freigabe einer Farbpalette muss ein Kontrast-Check erfolgen:**

1. **Primärfarbe (dunkel/text-on-light):** Mindestens WCAG AA 4,5:1 (normal text) oder 3:1 (large text ≥18pt).
2. **Sekundär-/Akzentfarbe (wenn als Textvordergrund genutzt):** Mindestens WCAG AA 4,5:1 gegen die vorgesehenen Hintergründe.
3. **Nicht-Text (Borders, Icons, Decorative):** 3:1 minimum, wenn Nutzer-Unterscheidung kritisch.

## Häufiger Stolperstein: warme Akzentfarben

Oranges, Rottöne, Golds sehen lebendig aus, verfehlen aber häufig 4,5:1 auf weißem Hintergrund:

| Farbe | Hex | Kontrast weiß | WCAG AA |
|-------|-----|--------------|---------|
| Navy | #1e2a5a | ~10:1 | ✓ |
| Warm Orange | #e0632a | ~3,5:1 | ✗ |
| Dunkelorange | #b8531e | ~5,8:1 | ✓ |

**Entscheidung im Design-Gate:** Entweder dunklerer Ton wählen ODER den Akzent nur als Hintergrundfarbe (Button) mit hellerm Text nutzen.

## Implementation

- Alle Tokens in CSS-Kommentaren mit Kontrast-Wert notieren (z. B. `/* Navy 10:1 WCAG AA */).
- Playwright-Tests oder Lighthouse-Audit als Verifikationsbeleg.
- Review-Gate: Kontrast-Audit muss **bestanden** sein, nicht optional.

## Keine Farb-Änderungen ohne Kontrast-Re-Check

Jede Anpassung an Design-Tokens (z. B. "machen wir den Akzent heller") erfordert einen neuen Kontrast-Check. Keine HEX-Edits ohne Verifikation.
