# Schema: platform-constraints.json

Die **autoritative Kanal-Registry** der SocialMedia-Abteilung. Kanäle sind **Daten, nicht Code**:
`content-creator` und `content-auditor` lesen ausschließlich diese Datei; kein Kanal ist im Agenten
fest verdrahtet. Ein neuer Kanal = eine neue Zeile hier (siehe `rules/kanaele-sind-daten.md`).

## Struktur

```json
{
  "kanaele": {
    "<kanal-key>": {
      "maxZeichen": 280,
      "maxHashtags": 2,
      "mentionFormat": "@handle | @Name",
      "assetTyp": "text | bild | video",
      "zählmodus": "x-weighted | utf16 | codepoints",
      "tonHinweis": "<kurzer kanal-nativer Ton-/Formathinweis>"
    }
  }
}
```

## Feld-Bedeutung

| Feld | Bedeutung |
|------|-----------|
| `maxZeichen` | Zeichen-Limit des `body`, gemessen nach `zählmodus` |
| `maxHashtags` | maximale Hashtag-Zahl je Post |
| `mentionFormat` | erwartetes Mention-Format (Auditor prüft dagegen) |
| `assetTyp` | `text` = reiner Textpost; `bild`/`video` = Post braucht zusätzlich einen `assetBrief` |
| `zählmodus` | **wie** gezählt wird — steuert die Zählfunktion in `rules/zeichenzaehlung.md`. Nie naives `len()` |
| `tonHinweis` | kanal-nativer Hinweis für den `content-creator` |

## Erweiterung (Instagram/TikTok später)

Eine neue Zeile mit `assetTyp: "bild"` bzw. `"video"` genügt. Der `content-creator` liefert dann
automatisch Caption + `assetBrief`; der `content-auditor` prüft den Textteil gegen die neuen Limits.
**Keine** Agenten-Datei wird angefasst.
