# Schema: copy.json

Maschinenlesbare Single Source der einsatzfertigen Copy. Vom `copywriter` geschrieben und in
dessen Selbstvalidierung gegen dieses Schema geprüft (Schema-, Slot-Contract- und Längen-Check)
— kein separater Auditor mehr.

## Pflicht-Struktur

```json
{
  "$schema": "../../.claude/templates/copy.schema.md",
  "meta": { "projekt": "<name>", "version": "1.0", "modus": "standalone | zulieferer", "voice": "<kurz>" },
  "slots": {
    "<slot-name>": {
      "typ": "headline | subline | body | cta | meta-title | meta-description",
      "text": "…",
      "maxLen": 60,
      "beweispunkt": "<optionaler Verweis auf messaging-decisions §4>"
    }
  },
  "kanaele": {
    "ad": [
      { "plattform": "search | social", "headline": "…", "body": "…", "maxLenHeadline": 30, "maxLenBody": 90 }
    ],
    "email": [
      { "betreff": "…", "maxLenBetreff": 50, "body": "…" }
    ]
  }
}
```

## Prüf-Regeln

### Schema-Check
- Gültiges JSON.
- `meta`, `slots` vorhanden. Jeder Slot hat `typ`, `text`, `maxLen`.
- Bei `meta.modus == "zulieferer"`: die Slot-Namen entsprechen den `data-testid`-Slots des
  geerbten DOM-Contracts.

### Slot-Contract-Check
- Die Menge der Slot-Namen in `slots` deckt sich **exakt** mit der maßgeblichen Slot-Liste
  (verkettet: DOM-Contract aus `design-decisions.md`; standalone: Deklaration in
  `messaging-decisions.md` §6). **Kein fehlender Slot, kein verwaister Eintrag.**

### Constraint-/Längen-Check
- Für jeden Slot: `len(text) <= maxLen`.
- Für jede Ad-Variante: `len(headline) <= maxLenHeadline`, `len(body) <= maxLenBody`.
- Für jede E-Mail: `len(betreff) <= maxLenBetreff`.
- Konventions-Defaults, falls im Slot nicht anders gesetzt: `meta-title` ≤ 60,
  `meta-description` 150–160, E-Mail-Betreff ≤ 50.
