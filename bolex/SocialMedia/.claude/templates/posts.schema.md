# Schema: posts.json

Maschinenlesbare Single Source der einsatzfertigen Social-Posts. Vom `content-creator` geschrieben,
vom `content-auditor` gegen dieses Schema geprüft (Schema-, Kanal-, Constraint- und
Ideen-Ref-Check der Prüfkette).

## Pflicht-Struktur

```json
{
  "$schema": "../../.claude/templates/posts.schema.md",
  "meta": { "projekt": "<name>", "version": "1.0", "modus": "standalone | zulieferer", "voice": "<kurz>" },
  "posts": [
    {
      "id": "post-001",
      "ideeRef": "idee-01",
      "kanal": "linkedin",
      "body": "…der vollständige Post-Text…",
      "hashtags": ["#KI", "#Bildung"],
      "mentions": ["@Beispiel"],
      "assetBrief": null,
      "notiz": "<optionaler Hinweis, z. B. Posting-Zeitfenster>"
    }
  ]
}
```

## Feld-Regeln

- `id` — eindeutig je Post.
- `ideeRef` — verweist auf eine `ideeRef`-ID aus `docs/ideen.md` (**freigegebene** Idee).
- `kanal` — muss einer Zeile in `platform-constraints.json` entsprechen (Kanal-Check).
- `body` — der Post-Text. Länge geprüft nach dem `zählmodus` des Kanals (**nicht** naiv).
- `hashtags` — Array; Anzahl ≤ `maxHashtags` des Kanals.
- `mentions` — Array; Format passend zum `mentionFormat` des Kanals.
- `assetBrief` — `null` bei `assetTyp == text`; sonst **Pflicht** (Beschreibung des zu
  produzierenden Bild-/Video-Assets — die Fabrik erzeugt kein Asset, nur den Brief).

## Prüf-Regeln (durch `content-auditor`)

### Schema-Check
- Gültiges JSON. `meta`, `posts` vorhanden. Jeder Post hat `id`, `ideeRef`, `kanal`, `body`,
  `hashtags`, `mentions`.

### Kanal-Check
- Jeder `kanal` existiert als Zeile in `platform-constraints.json`. Kein verwaister Kanal.

### Constraint-Check (weighted)
- Für jeden Post: `länge(body, zählmodus[kanal]) <= maxZeichen[kanal]` — siehe
  `rules/zeichenzaehlung.md` (URLs → feste Länge, Emoji/CJK weighted; **kein** naives `len()`).
- `len(hashtags) <= maxHashtags[kanal]`; jede `mention` matcht `mentionFormat[kanal]`.
- `assetBrief != null`, wenn `assetTyp[kanal] != "text"`.

### Ideen-Ref-Check
- Jeder `ideeRef` zeigt auf eine freigegebene Idee in `docs/ideen.md`. Kein Post ohne gültige Ref.
