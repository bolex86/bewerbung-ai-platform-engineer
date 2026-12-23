# Schema: tokens.json

Maschinenlesbare Single Source der Design-Werte. Vom `system-builder` geschrieben und von ihm
selbst gegen dieses Schema geprüft (Selbstvalidierung — kein separater Auditor mehr).

## Pflicht-Struktur

```json
{
  "$schema": "../../.claude/templates/tokens.schema.md",
  "meta": { "projekt": "<name>", "version": "1.0", "modus": "light | light+dark" },
  "color": {
    "text":       { "default": "#...", "muted": "#...", "inverse": "#..." },
    "background":  { "default": "#...", "surface": "#...", "inverse": "#..." },
    "brand":       { "primary": "#...", "accent": "#..." },
    "feedback":    { "error": "#...", "success": "#...", "warning": "#..." },
    "_kontrast":   { "text.default_on_background.default": "x.x:1", "...": "..." }
  },
  "typography": {
    "family": { "sans": "...", "mono": "..." },
    "scale":  { "xs": "...", "sm": "...", "base": "1rem", "lg": "...", "xl": "...", "2xl": "..." },
    "weight": { "regular": 400, "medium": 500, "bold": 700 },
    "leading":{ "tight": 1.2, "normal": 1.5 }
  },
  "space":      { "0": "0", "1": "...", "2": "...", "4": "...", "8": "..." },
  "radius":     { "sm": "...", "md": "...", "full": "9999px" },
  "shadow":     { "sm": "...", "md": "..." },
  "breakpoint": { "sm": "...", "md": "...", "lg": "..." }
}
```

## Prüf-Regeln (Schema-Check)
- Gültiges JSON.
- Alle **Pflicht-Kategorien** vorhanden: `color.text`, `color.background`, `color.brand`, `space`,
  `typography.scale`, `radius`, `breakpoint`.
- Jedes als Textvordergrund vorgesehene Farbpaar hat einen Eintrag in `color._kontrast` — dessen
  Wert prüft der **Kontrast-Check** real gegen WCAG AA (`design-tokens.md`).
- Bei `meta.modus == "light+dark"`: für jeden Farb-Token existiert der Dark-Gegenwert
  (Dark-Mode-Vollständigkeit).
- `tokens.css` spiegelt `tokens.json` (jeder Token als CSS Custom Property).
