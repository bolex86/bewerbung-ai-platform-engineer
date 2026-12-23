# Regel: Plattform-genaue Zeichenzählung (weighted)

**Geltung:** Jeder Constraint-Check des `content-auditor`; verbindlich auch für den
`content-creator`, damit er von Anfang an im Limit bleibt.

## Kernprinzip

Zeichen werden **so gezählt, wie die Plattform zählt** — nie mit naivem `len()`. Der `zählmodus`
je Kanal (`platform-constraints.json`) steuert die Zählweise:

| `zählmodus` | Zählweise | Für |
|-------------|-----------|-----|
| `x-weighted` | URLs → feste **23** Zeichen; „leichte" Ranges (Latein u. Ä.) = 1, alles andere (CJK, Emoji, …) = 2; Ergebnis gegen 280 | X/Twitter |
| `utf16` | UTF-16-Code-Units (entspricht JS `string.length`) | LinkedIn u. v. a. |
| `codepoints` | Unicode-Codepoints (`len` in Python) | einfache Fälle |

**Warum nicht naiv zählen:** X wrappt jede URL auf ~23 Zeichen — naives Zählen überschätzt und
lehnt gültige Posts ab. Emojis/CJK zählen bei X doppelt; in JS zählt ein Emoji als 2 UTF-16-Units.
Naives `len()` (Codepoints) trifft beides falsch.

## Das Modell zählt nie selbst

Die Zählung ist **Code**, kein Modell-Urteil. LLM-Zeichenzählung ist unzuverlässig **und** teuer.
Der `content-auditor` **führt das Skript aus** und liest Exit-Codes — er schätzt nichts.

## Referenz-Skript (`verify_posts.py`)

Der Auditor legt es unter `<abteilungsOrdner>/verification/verify_posts.py` ab und ruft es mit
`posts.json` + `platform-constraints.json` auf. Es implementiert **alle vier** Prüfungen der Kette
(Schema/Kanal/Constraint(weighted)/Ideen-Ref) und schreibt den Lauf-Log.

```python
#!/usr/bin/env python3
import json, re, sys, unicodedata

URL_RE = re.compile(r'https?://\S+')
X_URL_LEN = 23

def weight_x(cp: str) -> int:
    o = ord(cp)
    # "leichte" Ranges = 1, sonst 2 (CJK, Emoji, Symbole …) — Twitter text-config, vereinfacht
    if (0x0 <= o <= 0x10FF) or (0x2000 <= o <= 0x200D) or \
       (0x2010 <= o <= 0x201F) or (0x2032 <= o <= 0x2037):
        return 1
    return 2

def count(text: str, modus: str) -> int:
    if modus == "x-weighted":
        # URLs zuerst durch feste Länge ersetzen
        stripped = URL_RE.sub("", text)
        n_urls = len(URL_RE.findall(text))
        total = sum(weight_x(c) for c in stripped) + n_urls * X_URL_LEN
        return total
    if modus == "utf16":
        return len(text.encode("utf-16-le")) // 2
    # codepoints (Default)
    return len(text)

def main(posts_path, constraints_path, ideen_path=None):
    fails = {"schema": 0, "kanal": 0, "constraint": 0, "ideenRef": 0}
    try:
        posts = json.load(open(posts_path, encoding="utf-8"))
        reg = json.load(open(constraints_path, encoding="utf-8"))["kanaele"]
    except Exception as e:
        print(f"[SCHEMA] FAIL: {e}"); sys.exit(1)

    # freigegebene Ideen (optional)
    freigegeben = set()
    if ideen_path:
        try:
            txt = open(ideen_path, encoding="utf-8").read()
            freigegeben = set(re.findall(r'idee-\d+', txt))
        except Exception:
            pass

    if "posts" not in posts:
        print("[SCHEMA] FAIL: 'posts' fehlt"); sys.exit(1)

    for p in posts["posts"]:
        pid = p.get("id", "?")
        # Schema
        for f in ("kanal", "ideeRef", "body", "hashtags", "mentions"):
            if f not in p:
                print(f"[SCHEMA] {pid} FAIL: Feld '{f}' fehlt"); fails["schema"] += 1
        kanal = p.get("kanal")
        # Kanal
        if kanal not in reg:
            print(f"[KANAL] {pid} FAIL: Kanal '{kanal}' nicht in Registry"); fails["kanal"] += 1
            continue
        k = reg[kanal]
        # Constraint (weighted)
        n = count(p.get("body", ""), k["zählmodus"])
        if n > k["maxZeichen"]:
            print(f"[CONSTRAINT] {pid} FAIL: body {n}/{k['maxZeichen']} ({k['zählmodus']})")
            fails["constraint"] += 1
        else:
            print(f"[CONSTRAINT] {pid} PASS: body {n}/{k['maxZeichen']} ({k['zählmodus']})")
        if len(p.get("hashtags", [])) > k["maxHashtags"]:
            print(f"[CONSTRAINT] {pid} FAIL: hashtags {len(p['hashtags'])}/{k['maxHashtags']}")
            fails["constraint"] += 1
        if k["assetTyp"] != "text" and not p.get("assetBrief"):
            print(f"[CONSTRAINT] {pid} FAIL: assetBrief fehlt (assetTyp={k['assetTyp']})")
            fails["constraint"] += 1
        # Ideen-Ref
        if ideen_path and p.get("ideeRef") not in freigegeben:
            print(f"[IDEENREF] {pid} FAIL: ideeRef '{p.get('ideeRef')}' nicht freigegeben")
            fails["ideenRef"] += 1

    print(f"\nEXIT schema={min(fails['schema'],1)} kanal={min(fails['kanal'],1)} "
          f"constraint={min(fails['constraint'],1)} ideenRef={min(fails['ideenRef'],1)}")
    sys.exit(0 if sum(fails.values()) == 0 else 1)

if __name__ == "__main__":
    main(*sys.argv[1:])
```

Aufruf (Auditor): `python verify_posts.py <posts.json> <platform-constraints.json> <docs/ideen.md>`
→ rohe Ausgabe + Exit-Code in `verification/lauf-<n>.log` umlenken.

## Hinweis

Das Skript ist die **Referenz**, nicht heilig: Die weighted-Ranges für `x-weighted` sind eine
praktikable Näherung an Twitters `text`-Konfiguration (leichte Ranges = 1, Rest = 2, URL = 23).
Wird die Zählung je zu grob, verfeinert man die Ranges hier **einmal** — die Agenten bleiben
unverändert, weil sie nur das Skript ausführen.
