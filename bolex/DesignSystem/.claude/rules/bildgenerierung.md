# Lokale Regel: Bildgenerierung (Higgsfield-CLI)

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus der Erweiterung
des DesignSystems um generierte Bilder (2026-08-09). Sie regelt, **wann** Bilder generiert werden,
**wie** sie eingefroren werden und **wer** sie konsumiert.

## 1. Bild als Rohmaterial, symmetrisch zum Scout

Der `design-scout` fotografiert fremde Seiten **rein** (`research/shots/`); der `image-producer`
generiert die eigenen Produktbilder **raus** (`assets/generated/`). Beide sind leichtgewichtige,
on-demand-Produzenten, best-effort, ohne Design-Entscheidung. Kein anderer Agent ruft die
Higgsfield-CLI — Bilderzeugung ist **allein** die Aufgabe des `image-producer`.

## 2. „Nur wenn es braucht" — Triage über den Bildplan

Es wird **nicht automatisch** generiert. Der `design-lead` entscheidet in der Richtungs-Phase, ob
das Projekt eigene Bilder braucht, und drückt das über **zwei** Triage-Signale aus:

- `bildgenerierungNötig` (bool) — im Brief gesetzt, wandert in den State.
- ein Abschnitt **„Bildplan"** in `richtung.md` (nur wenn `true`): die Bestell-Liste (s. §3).
- `image-producer` in `benötigteSpezialisten` — nur dann spawnt der Orchestrator ihn.

Faustregel für den `design-lead`:

| Projekttyp | Bilder generieren? |
|---|---|
| Website / Landingpage / Marketing-Seite | **ja** — Hero, Produkt, Hintergründe, Texturen |
| Webtool / Dashboard / SaaS-UI / App-Chrome | **nein** — das ist Daten + Komponenten, keine dekorativen Fotos |
| Browser-Extension | **nein** (`extension-csp.md`: keine externen Bilder; alles inline) |

Im Zweifel **nicht** generieren (spart Credits + hält die Anti-Generik-Disziplin: ein Bild muss
einen begründeten Zweck im Layout haben, sonst gehört es nicht rein).

## 3. Bildplan = Vertrag (im `richtung.md`)

Der Bildplan ist Teil des **bindenden** Design-Vertrags, nicht Inspiration. Pro Bild **eine Zeile**:

`Slot (data-testid) | Zweck | Typ (Foto/Illustration/Textur/Hintergrund) | Seitenverhältnis | Modell | Stil-Prompt | Alt-Text`

- Der **Stil-Prompt** ist aus Designthese + Palette + `subject-notes` abgeleitet — nicht generisch
  („professional business photo"), sondern spezifisch fürs Sujet. Er muss die **Default-Sperrliste**
  respektieren (kein Neon/Sparkle/Gradient-KI-Look, außer der Vertrag begründet es).
- Der **Slot** ist derselbe `data-testid`, den `system-builder`/`documentation` später im
  DOM-Contract vergeben — so passt jedes Bild eindeutig in seine Position.

## 4. Reproduzierbarkeit: einmal produzieren, dann einfrieren

KI-Bilder sind nicht deterministisch → das widerspricht dem Firmenprinzip „gleicher Input →
nachvollziehbar". Auflösung wie beim Scout:

- Der `image-producer` läuft **einmal**; sein Output sind **eingefrorene, versionierte Dateien**
  unter `assets/generated/`.
- Ab da konsumieren `mockup-designer`, `system-builder`, `documentation` und Development
  **ausschließlich die Dateien** — der Generator wird nicht erneut aufgerufen.
- `assets/generated/manifest.json` hält **Prompt + Modell + Seed** je Bild fest — damit ist ein
  *bewusstes* Neu-Generieren nachvollziehbar. Ungefragtes Regenerieren ist verboten (zöge die
  freigegebenen Mocks unter Benedikt weg).

## 5. Konsum in den Mocks + Fallback

- `mockup-designer` bettet die Bilder aus `assets/generated/` in die Mocks ein (echtes Bild an
  GATE 2, kein grauer Kasten). Alt-Text kommt aus dem Manifest.
- **Fallback:** Ist der `image-producer` `übersprungen` (kein Account / CLI nicht eingeloggt), baut
  der `mockup-designer` **saubere, tonrichtige Platzhalter** (Palette-Flächen mit Slot-Label) —
  niemals Broken-Image-Icons — und vermerkt „Bilder ausstehend" im Handoff. Der Auftrag blockiert
  dadurch **nicht**.

## 6. Qualität (Zwei-Strom, ohne maschinelles Gate)

- **Subjektiv** („sieht das Bild richtig/markengerecht aus") → trägt allein **GATE 2**.
- **Selbstvalidierung** (`system-builder`, kein separater Auditor mehr): beim Verdrahten der Bilder
  prüft der Bau-Agent, dass jedes `<img>` einen nicht-leeren `alt` hat, der `src` real existiert
  (kein toter Pfad), die Dateigröße plausibel ist und Text-über-Bild auf WCAG AA zielt. Fehler
  behebt er vor der Rückgabe; es gatet kein separates Prüf-Gate.

## 7. Security / Kosten

- Higgsfield-CLI nutzt **Account-Login (`higgsfield auth login`), keine API-Keys** → nichts Geheimes
  landet in Code, State, Handoffs oder Commits (`security.md`). Setup: `.claude/CLI-HIGGSFIELD.md`.
- Generierung ist ein **externer Call + Credit-Verbrauch** = außenwirksame Aktion. Sie ist über die
  **GATE-1-Freigabe** abgedeckt: der Bildplan liegt Benedikt bei der Richtungs-Freigabe mit vor —
  gibt er die Richtung frei, genehmigt er „generiere diese N Bilder".
- Der CLI-Login ist session-/interaktiv-gebunden → läuft nur mit Benedikt in der Session, nicht in
  Cron/headless. Für den synchronen BOLEX-Betrieb unkritisch.

## 8. Alternative: Manuell gelieferte Bilder statt Generierung

**Variante:** Benedikt liefert statt generierter Bilder eigene Dateien manuell nach (z.B. echte
Fotos, vorproduzierte Assets). Das ist erlaubt und folgt derselben Verdrahtungslogik wie generierte
Bilder.

### 8a. Manifest-Tracking für manuell gelieferte Assets

- `status="manuell geliefert (Benedikt)"` — statt `status="generiert"`.
- `model="manuell (Benedikt)"` — statt des KI-Modells (z.B. `"nano_banana_flash"`).
- `file` gesetzt auf die lokale Pfad-/Dateinamen (z.B. `"cta-ambience.png"`).
- `grund` entfällt (kein Fehler, bewusste Entscheidung).
- Alt-Text, Seitenverhältnis, Deckkraft, Overlay-Farben aus Bildplan gelten **unverändert**.

**Beispiel:**
```json
{
  "id": "cta-ambience",
  "slot": "cta-ambience",
  "status": "manuell geliefert (Benedikt)",
  "model": "manuell (Benedikt)",
  "file": "cta-ambience.png",
  "alt": "Warm beleuchteter Werkstatt-Tisch mit offenem Laptop, unscharf",
  "zielwert_deckkraft": 0.78,
  "zielwert_overlay": "rgba(21,25,30,0.78)"
}
```

### 8b. Verdrahtung ohne Layout-Änderung

Der `system-builder` verdrahtet manuell gelieferte Bilder **genau wie generierte**:
- Datei in `assets/generated/` ablegen.
- `<img src="...">`-Tag mit korrekt lesbar gemachtem `src` setzen.
- Alt-Text, `aria-hidden`, `opacity`, Overlay-Farben aus Manifest anwenden.
- Beide Themes (falls `[data-theme]` vorhanden) konsumieren dieselbe Datei.

→ Kein Unterschied in der Verdrahtungslogik. Manifest sagt nur: „Dieser Slot ist manuell gefüllt."

### 8c. Fallstricke

- **Keine neuen Dateitypen / Effekte erfinden.** Alt-Text und visuelle Auflagen stammen aus dem
  Bildplan (geschrieben vor der Lieferung); manuell = nur das Medium, nicht die Absicht.
- **Größe/Format prüfen:** `system-builder` prüft bei der Selbstvalidierung, dass die Datei existiert,
  nicht 0 Bytes ist, und plausible Dimension hat. Fehlende Datei → Fehler vor Rückgabe beheben.
- **Keine Regenerierung.** Ist eine Datei erst verdrahtet, wird sie nicht später „nachgebessert" oder
  gegen eine andere ausgetauscht (würde die Mocks unter Benedikt in GATE 2 verändern).
  Nachlieferung erfolgt nur, wenn die bisherige ausfällt oder explizit `gestaltungsRunden.freigabe++` läuft.
