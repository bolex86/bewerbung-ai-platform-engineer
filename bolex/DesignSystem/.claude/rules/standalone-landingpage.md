# Lokale Regel: Standalone-Landingpage-Sonderfall (Destillat ORDER-006)

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus der Systembau-Phase von ORDER-006 beispiel (Librarian-Destillat — nur verhaltensänderndes Wissen).

## 1. Standalone-Landingpage: Kein `src/`-Refactor nötig

**Kontext:** Manche Projekte bestehen aus **einer einzelnen, freigegebenen `index.html`** (Marketing-Seite, Kampagnen-Landingpage), keine Component-Galerie.

**Regel:** Der `system-builder` ersetzt diese **nicht** durch ein generisches Referenz-Komponentensystem.
Stattdessen:
- **Systematisieren:** Tokens aus dem `index.html` extrahieren, CSS-Custom-Properties in `tokens.css`.
- **Finalisieren:** Bilder verdrahten, `design-decisions.md` als eingefrorener DOM-Contract schreiben.
- **Layout unverändert:** Alle visuellen Entscheidungen bleiben exakt wie im Mockup-Freigabe-Render.

→ **Output:** `index.html` ist gleichzeitig Styleguide *und* Deployment-Artefakt; `src/` entfällt.

## 2. Warum Sonderfall?

Eine komplette Component-Galerie `src/` braucht nur, wenn **mehrere unabhängige Seiten/Produkte** die Tokens + Components renutzen. Einzelne Landingpages sind Unikate — da zahlt sich das Gerüst nicht aus. Stattdessen: das echte Werk sauber aufschreiben (Tokens, Contract) und behendig machen (Bilder, Manifest).

## 3. Contract-Dokumentation bleibt gleich

`design-decisions.md` mit `data-testid` pro strukturellem Element gilt auch für standalone:
- Alle `<img>`, `<form>`, Schnitt-Marker (Hero, CTA, Footer) mit `data-testid` versehen.
- Tabelle §7: `Selector | Element | Attribut` dokumentiert alle.
- Diff gegen `index.html` muss leer sein (Selbstcheck: `Contract-Selektoren === gerenderte Selektoren`).

## 4. Bilder + Manifest: Logik bleibt gleich

Ob `src/assets/` oder nur `assets/`:
- Manifest führt **je Slot** sein Status auf: `status="generiert"` oder `status="manuell geliefert (Benedikt)"`.
- Alt-Text, Deckkraft, Overlay-Farben aus Bildplan gelten unverändert.
- Wert für Nachvollziehbarkeit: Seed + Modell (generiert) oder `model="manuell (Benedikt)"` (manuell).

## 5. Fallback bei fehlgeschlagener Generierung

Sind Bilder-Slots noch nicht mit echten Dateien gefüllt:
- Tonrichtige Platzhalter aus Palette-Tokens (flache Flächen, Slot-Label) — nie Broken-Image-Icons.
- `manifest.json` führt beide als `status="fehlgeschlagen"` mit Prompts (für Nachlieferung bereit).
- Auftrag blockiert nicht (bei standalone ist GATE 2 die Abnahme; Bilder können später nachgeliefert werden).
