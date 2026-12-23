# Lokale Regel: Design für Browser-Extensions (CSP & Assets) — Destillat ORDER-002-SZ

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus der
Phase brief und systembau von ORDER-002-SZ (Librarian-Destillat — nur verhaltensänderndes
Wissen für Extension-Projekte).

## 1. CSP-Kontext von Anfang an beachten

**Kontext:** Browser-Extensions laufen unter **Content Security Policy (CSP)**, die externe
Ressourcen sperrt (externe Fonts, externe Scripts, externe Images).

**Regel:** Im Design-Brief und der Richtungs-Phase **explizit deklarieren**: „Das ist eine
Extension; CSP gilt von Anfang an. Was bedeutet das für unsere Gestaltwahl?"

- Keine WebFonts (**System-Font-Stack** oder vollständig inline eingebundene Fonts)
- Keine externen SVG-Assets (nur **Inline-SVG**)
- Keine externen Icon-CDNs
- Alle Bilder/Icons sind **lokal** oder **Base64-inline**

## 2. System-Font-Stack ist reale Zielentscheidung, nicht Prototyp-Behelf

**Falle:** Designer denken oft: „Jetzt nehme ich System-Fonts, weil CSP; beim Release nehmen wir
dann Web-Fonts." Falsch.

**Prinzip:** System-Font ist die **echte, finale Ästhetik-Entscheidung** für diesen Auftrag.
Das Layout, die Typografie-Hierarchie, die visuellen Abstände — **all das ist auf System-Fonts
abgestimmt.**

- Zum Design führt: „Werkzeug-Look" (rational, direkt, nicht Marketing)
- Keine Überraschung in Implementation: Design und Code stimmen visuell 1:1 überein.

## 3. Marker-relevante Psychologie: "Nicht-KI"-Look bewusst wählen

**Kontext (falls relevant):** Hat das Produkt eine Anti-KI-Positionierung oder ist es ein
Extraktions-Tool (nicht generativ):

- **Kein KI-Look:** verzichte auf Neon, Sparkle, Gradient-Heavy, animierte Effekte
- **Marker-/Highlighter-Metapher:** visuelle Kohärenz zur Funktion (extraktiv = man markiert
  Bestehendes, nicht generiert)
- **Ikonografie:** sollte die Idee verstärken, nicht gegen sie arbeiten

→ Das ist keine "generelle Regel", sondern nur relevant, wenn der Auftrag explizit
Anti-Generativ oder Extraktions-fokussiert ist. Sonst ignorieren.

## 4. Folgen für die Referenz-Galerie

- **`src/index.html`:** komplett self-contained, zero externa (html-validate best practices)
- **Assets:** `assets/` mit SVG-Dateien je Größe + glyph.svg (`currentColor`-ready)
- **CSS:** nur `var(--token)`, Inline-Styles nicht erlaubt (verifikation-html.md §1)
- **README:** explizit erwähnen, dass das System-Font und Inline-SVG **absichtlich** ist,
  damit Development nicht versucht, es "aufzupeppen"

→ Tooling ist ehrlich: build Exit 0, keine Warnungen über fehlende Assets.
