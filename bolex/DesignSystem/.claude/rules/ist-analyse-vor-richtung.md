# Lokale Regel: Ist-Analyse vor Richtungsentwurf (Bestandsprodukte) — Destillat ORDER-012

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus der
Brief- und Analyse-Phase von ORDER-012 (Librarian-Destillat — nur verhaltensänderndes Wissen).

## 1. Wann diese Regel gilt

**Kontext:** Der Brief betrifft ein Bestandsprodukt (Live-Seite, produktiv) und verlangt Änderungen
an Struktur, Dramaturgie oder Fokus (nicht nur Copy/Farbe/Layout-Tweaks).

**Beispiele:**
- „weniger Listen, mehr Emotionen" (ORDER-012)
- eine neue Seitensektion hinzufügen oder entfernen
- Hero-Mechanik, Navigationslogik, oder Kundenreise umgestaffeln

**Nicht davon betroffen:** rein visuelle Facelifts (Farbschema, Schrift), Copy-Updates, oder
isolierte Komponenten-Änderungen ohne Auswirkung auf Gesamtseite.

## 2. Ablauf: Ist-Analyse vor Richtung

**Vor** der Richtungs-Phase (design-lead schreibt `richtung.md`):

1. **Screenshot-Audit:** Ist-Seite fotografieren (Playwright oder Chrome, Desktop + Mobil).
   - Quellen:
     - Produktivseite live (HTTP-Request)
     - Quellcode lesen (z.B. Blazor-Template, `Landing.razor`), um testids und Struktur zu verstehen
     - Optional: Wettbewerbsseiten.
   - Output: `research/shots/` mit Viewport-Angaben; `research/shots/abschnitte/` mit Zerlegt-Screenshots (Skript-unterstützt, z.B. `slice.mjs` per Playwright).

2. **Ist-Analyse schreiben** (`docs/analyse-landingpage.md`):
   - **Was ist gut, was ist schwach:** je Sektion Listen, Bilder, Ton, Kontrast, Ladezeiten.
   - **Listenbudget zählen:** wie viele listenartige Strukturen, wie viele Einträge pro Sektion, Verhältnis Bild:Text.
   - **Lücken:** fehlende Mobil-Screenshots, ungeklärte Rechte, browserbestimmte Fallstricke.
   - **Verbesserungs-Hebel:** konkrete Stelle → konkrete Idee (z.B. „Hero erklärt statt zu berühren → randabfallendes Foto, Headline im Bild").
   - Zielgruppe/Persona klären (z.B. „Lea zieht in die Schweiz, mobil im In-App-Browser, braucht Reihenfolge und Fristen").

3. **Benedikts Auftrag verankern:** Im Brief die explizite Änderungsvision (z.B. „weniger Listen,
   mehr Emotionen") — diese wird in der Analyse prüfbar (z.B. Listenbudget reduzieren).

## 3. Nutzen für die Richtung

- **Faktengestützte Entscheidungen:** Die Richtung (`richtung.md`) ruht auf Analyse, nicht auf Hypothesen.
  Benedikts Auftrag („Wizard bleibt stabil") wird mit Ist-Daten begründet.
- **Keine Umzüge ohne Grund:** Ein Funnel-Umbau (z.B. „Preise nach FAQ") geschieht nicht, weil es
  ein anderes Produkt tut, sondern weil die Ist-Analyse einen Schmerz zeigt.
- **Risikoabbau:** Bekannte Fallstricke (Mobil-Ladezeit, Kontrast über Fotos, Funktionstests)
  sind früh sichtbar.

## 4. Fallstricke

- **Analyse ist nicht Entwurf.** Beschreibe, was ist, nicht, was sein sollte. Die Hebel sind Vorschläge,
  die Richtung trifft die Entscheidung.
- **Keine Personalien der Ist-Seite bewerten.** „Das Layout ist hässlich" ist keine Analyse; „Hero zeigt
  Werkzeug statt Ziel" ist Analyse.
- **Mobil-Screenshots:** Ist einer der drei Viewports (z.B. iPad) nicht zugänglich (Cloudflare-Blockade,
  kein physisches Gerät), dokumentiere die Lücke explizit. Das spart später Überraschungen.

