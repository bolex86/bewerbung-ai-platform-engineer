# Lokale Regel: Statische Seiten ohne Backend

Appliziert auf Projekte, die **eine oder mehrere Single-Page-Templates** ohne Backend/API liefern (z. B. Marketing-Landingpages).

## Architektur: DOM-Contract statt API-Vertrag

Bei Seiten ohne Backend tritt an die Stelle des eingefrorenen API-Vertrags ein **DOM-Contract**:

- **Definieren:** Im Architektur-Dokument (§10 oder gleichwertig) alle stabilen Selektoren als `data-testid`-Attribute festlegen — primär semantische Ankerpunkte (z. B. `data-testid="hero-headline"`, `data-testid="course-card"`, `data-testid="cta-primary"`).
- **Einfrieren:** Der DOM-Contract wird nur vom Architect geändert, nicht von Frontend-Agenten.
- **Verifikation:** Der `frontend`-Agent schreibt und fährt die E2E-Suite gegen diese Selektoren (Playwright Smoke, nicht gegen API-Schema) und liefert `verification/lauf-<n>-frontend.log`.

### Vorrang bei verketteten Aufträgen: DesignSystem besitzt den DOM-Contract

Kommt der Auftrag **von DesignSystem** (verkettet: DesignSystem → Development), existiert der
DOM-Contract bereits — eingefroren in `<projektOrdner>/DesignSystem/design-decisions.md`.
Dann gilt:

- **Adoptieren statt neu erfinden:** Der Architect **liest** diesen Contract und **übernimmt ihn
  unverändert** (per Referenz) in sein Architektur-Dokument. Er erfindet nur dort einen DOM-Contract,
  wo **keiner** geliefert wurde (reiner Development-Auftrag ohne DesignSystem).
- **Read-only Ownership:** DesignSystem besitzt diese Selektoren. Weder Architect noch Frontend
  ändern sie.
- **Bruch → Eskalation, kein stiller Edit:** Ist ein gelieferter Selektor im gewählten Stack
  **technisch unmöglich**, ändert der Architect ihn **nicht** selbst — er **eskaliert an den CEO**
  (einziger legaler Rückkanal; Abteilungen rufen sich nicht gegenseitig). Der CEO schaltet einen
  DesignSystem-Nachlauf oder entscheidet.

## Build-Sicht: bewusstes Naming für No-op-Build

Der Build ist oft ein **No-op** (src→dist Kopie, keine echte Kompilation). Das muss explizit so benannt sein:

- `build.js` (oder gleichwertiges Skript) führt nur `fs.cpSync(src, dist)` aus oder ähnlich.
- Der Script-Exit muss **ehrlich 0** sein (nicht-existentes src → Exit 0, IO-Fehler → Exit 1).
- Das ermöglicht, dass `build_exit==0` als maschinelle Tatsache prüfbar bleibt.

## Verifikation: html-validate + Playwright Smoke

Die Verifikationskette ist:

1. **html-validate** gegen src/index.html (semantisches HTML, Zugänglichkeit).
2. **Playwright Smoke** gegen dist/ (DOM-Contract erfüllt).
3. **Reihenfolge:** build → validate → test (webServer bedient dist/, muss vorhanden sein).

## Content-Modell

Content liegt direkt im semantischen HTML (kein JSON, kein CMS-Backend). Das verbessert SEO/Performance und entfällt CORS/JS-Risiken.

### Vorrang bei verketteten Aufträgen: Marketing besitzt die Copy

Kommt der Auftrag **über Marketing** (verkettet: DesignSystem → Marketing → Development), ist der
Text bereits geschrieben — als `copy/copy.json` unter `<projektOrdner>/Marketing/`, an genau die
DOM-Slots ausgerichtet, die DesignSystem im DOM-Contract eingefroren hat. Dann gilt:

- **Einsetzen statt texten:** Der Frontend-Agent **liest** `copy/copy.json` und **füllt** die
  DOM-Slots mit dieser Copy. Er schreibt **keinen** eigenen Text und erfindet keine Botschaft.
- **Read-only Ownership:** Marketing besitzt die verbale Ebene (Copy, Voice & Tone). Development
  platziert die Texte nur, ändert sie nicht.
- **Slot ohne Copy / Copy ohne Slot → Eskalation, kein stiller Edit:** Passt ein Slot nicht zur
  gelieferten Copy (fehlender/überzähliger Eintrag), textet Development **nicht** selbst nach —
  es **eskaliert an den CEO** (einziger legaler Rückkanal; Abteilungen rufen sich nicht gegenseitig).
  Der CEO schaltet einen Marketing-Nachlauf oder entscheidet.

Nur wenn **keine** Marketing-Copy geliefert wurde (reiner Development-Auftrag), schreibt Development
die Inhalte selbst — dann als deutlich gekennzeichnete **Platzhalter** (HTML-Kommentare, suchbar
für Content-Pfleger).

## Formular-Zustellung ohne Backend

Standardkanal: `mailto:...` (serverlos, DSGVO-arm, keine Secrets). Alternatives Design erfasst Requirements-Gate separat.

Clientseitigung Validierung **muss** sich auf Fehlerblock/ARIA konzentrieren, **nicht** auf fehlerhafte Submissions blockieren (siehe `progressive-enhancement-form.md`).
