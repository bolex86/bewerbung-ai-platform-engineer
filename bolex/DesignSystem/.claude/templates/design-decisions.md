# Design-Decisions: <Projektname>

> **Der bindende Vertrag** des Design-Systems. Vom `documentation`-Agenten geschrieben,
> vom Orchestrator eingefroren. **DesignSystem besitzt dieses Dokument.** Bei verketteten
> Aufträgen erbt Development es **read-only** — der Architect adoptiert es, erfindet es nicht neu.
> Analog zum ADR bei Development.

- **Auftrag:** <ORDER-ID>
- **Modus:** <standalone / zulieferer>
- **Stand:** <YYYY-MM-DD> · freigegeben an GATE 2: <ja/nein>

## 1. Marke & Richtung
- **Zielgruppe/Persona:** <…>
- **Mood/Tonalität:** <…>
- **Kern-Entscheidung:** <die visuelle Sprache — kurz, warum sie die Zielgruppe trifft>

## 2. Farben (mit Kontrast-Werten)
| Token | Hex | Verwendung | Kontrast | WCAG AA |
|-------|-----|-----------|----------|---------|
| `--color-...` | #... | Text auf hell | ~x:1 | ✓/✗ |

> Jeder als Textvordergrund genutzte Ton **muss** WCAG AA erfüllen (4,5:1 normal / 3:1 large).
> Siehe globale/lokale `design-tokens.md`.

## 3. Typografie
- Schriftfamilien, Skala (z. B. 1.250 major third), Gewichte, Zeilenhöhen.

## 4. Spacing, Radii, Schatten, Breakpoints
- Spacing-Skala · Radien · Schatten-Stufen · Breakpoints (Dark-Mode-Vollständigkeit, falls vorgesehen).

## 5. Layout-Prinzipien
- Grid, Ausrichtung, Dichte, Zustände (hover/focus/active/disabled).

## 6. Komponenten-Anatomie
- Je Komponente: Aufbau, Varianten, Zustände, welche Tokens sie konsumiert.

## 7. DOM-Contract (eingefroren)

> Die **autoritative, vollständige** Liste stabiler `data-testid`-Selektoren. Der `system-builder`
> vergibt sie und validiert selbst, dass jeder Selektor im gerenderten HTML existiert; Development
> (frontend) hält sie exakt ein. **Nur DesignSystem ändert diese Liste** — bei technischem Bruch
> eskaliert Development an den CEO, ändert sie nie selbst.

| Selektor | Komponente/Anker | Anmerkung |
|----------|------------------|-----------|
| `data-testid="..."` | <…> | <…> |

## 8. Konsum-Hinweis für Development (bei modus=zulieferer)
- Tokens: `tokens/tokens.css` (`var(--token)`) + `tokens/tokens.json`.
- Referenz-Komponenten: `src/` — **übersetzen** in den Zielstack, nicht 1:1 kopieren; Tokens +
  DOM-Contract exakt einhalten.
- Assets: `assets/*.svg`.
