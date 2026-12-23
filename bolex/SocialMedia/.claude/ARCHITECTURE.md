# SocialMedia — Architektur der Abteilung
Version: 1.0 · Stand: 2026-08-07

Abgeleitet vom Development-Referenzmuster (`../../.claude/ARCHITECTURE.md`), dem
Marketing-Muster (`../../Marketing/.claude/ARCHITECTURE.md`) und den globalen `rules/`.
Diese Notiz hält die **zehn durchgegrillten Entscheidungen** fest, die SocialMedia von seinen
Nachbarn unterscheiden.

## Rolle

SocialMedia ist eine **eigenständige Fachabteilung**: ein Team aus Agenten mit eigenem
Orchestrator, das aus einer Idee (oder einem Marketing-Vertrag) **kanal-native, organische
Social-Posts** produziert. Es **besitzt** die kanal-native organische Ebene (Posts je Plattform,
Hashtag-/Mention-Taktik). Positionierung und Voice & Tone erbt es bei verketteten Aufträgen von
Marketing **read-only**; die visuelle Mood und den GTM-Rahmen berührt es nicht.

**Bewusste Kern-Eigenheit:** SocialMedia ist eine **reine Content-Fabrik** — es **liefert nur
Dateien, es postet nicht.** Damit bleibt es im selben „liefert Artefakte"-Muster wie Development,
DesignSystem und Marketing; keine Plattform-Zugänge, keine Secrets, keine außenwirksame Aktion.

## Entscheidungslog

| # | Ast | Entscheidung |
|---|-----|--------------|
| 1 | **Natur** | **Reine Content-Fabrik** — liefert nur Dateien, **postet nicht**. Kein Publishing, keine OAuth/Secrets, keine gerenderte Vorschau. Wächst später zu *simuliertem* Publishing (mit Release-Gate, analog Development-Deployment), ohne die Architektur zu brechen. |
| 2 | **Deliverable** | Drei schlanke Dateien: `posts.json` (Maschinen-Wahrheit, schema-geprüft), `posts.md` (lesbare Fassung zum Durchlesen/Rüberkopieren, ersetzt die Vorschau), `content-plan.md` (**dünner Rekord**: Content-Säulen, Voice-Anpassung je Kanal, Kadenz — **kein bindender Vertrag**). **Kein `HANDOVER.md`** — SocialMedia ist terminal, kein Downstream-Konsument. |
| 3 | **Kanäle** | Start **LinkedIn + X**. **Kanäle sind Daten, nicht Code:** `templates/platform-constraints.json` trägt eine Zeile je Kanal (`maxZeichen`, `maxHashtags`, `mentionFormat`, `assetTyp`, `zählmodus`, `tonHinweis`). `content-creator` und `content-auditor` lesen diese Tabelle — sie kennen **keinen** Kanal fest. Instagram/TikTok später = neue Zeile mit `assetTyp: bild/video` → Creator liefert Caption + Asset-Brief. **Null Agenten-Änderung.** (Siehe `rules/kanaele-sind-daten.md`.) |
| 4 | **Input/`modus`** | **Beides möglich, vom CEO gesetzt.** `zulieferer`: erbt `messaging-decisions.md` read-only (**nur** das — **kein** `design-decisions.md`, SocialMedia hat keinen visuellen Output; die Voice steckt schon im Messaging-Vertrag). `standalone`: `content-lead` leitet im *einen* Opus-Pass selbst eine leichtgewichtige Positionierung/Voice aus dem rohen Thema ab (kein zweiter Spawn). |
| 5 | **Prozess** | **5 Phasen** (Ideen · Produktion · Verifikation · Destillat · Übergabe), **1 Gate**: **Ideen-Gate** („teilen → ausarbeiten → generieren"), per Triage skippbar. Zwei getrennte Zähler: **Gestaltungs-Schleife** am Ideen-Gate (Cap 2) + **maschineller Rework** am Agenten (Cap 2). **Kein Contract-Gate, kein Copy-Freigabe-Gate.** |
| 6 | **Verifikation** | **Zwei Ströme.** *Maschinell* (gated Fortschritt): Schema · Kanal-Existenz · **Constraint mit plattform-genauem (weighted) counting** · Ideen-Ref. *Subjektiv* (Hook/Voice/Compliance/Faktentreue): trägt das Ideen-Gate + dein finaler Blick. Nie das eine als das andere ausgeben. **Kein Engagement-Score als Pseudo-Grün.** |
| 7 | **Kader** | **5 + 1 (+ optionaler `trend-scout`):** `socialmedia` (Orchestrator, Sonnet) · `content-lead` (**Opus**, ungesplittet: Ideen-Brainstorm + Hook/Winkel/Voice je Idee + Triage — **der einzige Opus-Spawn**) · `content-creator` (Sonnet) · `content-auditor` (Haiku, Verifikations-Gate) · `documentation` (Sonnet) · `librarian` (Haiku, optional) · `trend-scout` (Haiku, optional, `WebSearch`). **Kein `preview-builder`** (keine Vorschau), **kein `gtm-planner`** (GTM gehört Marketing). |
| 8 | **Verkettung** | **Der CEO verkettet.** `… → Marketing → SocialMedia` (bzw. standalone). SocialMedia konsumiert `messaging-decisions.md` **read-only** und ordert **nie** direkt bei Marketing (Nesting-Limit, Firmen-Entscheidung 5); fehlt Input → Eskalation an CEO. **Terminal:** fertige Posts gehen zurück an Benedikt — **kein Release-Gate** (kein Publishing), die Content-Übergabe *ist* der Abschluss. |
| 9 | **Token-Disziplin** | Bewusst leichtgewichtig: **ein** Opus-Spawn; Triage/Right-Sizing (Mini-Auftrag skippt Gate + Doku + Librarian; `trend-scout` nur bei `trendRecherche`); kleine Kontexte (nur relevante Vertrags-Abschnitte); **Zählen als Skript** (das Modell zählt nie selbst Zeichen — teuer und unzuverlässig; siehe `rules/zeichenzaehlung.md`). |
| 10 | **Trend-Recherche** | Optionaler `trend-scout` (Haiku, `WebSearch`/`WebFetch`) läuft **vor** dem `content-lead`, wenn `trendRecherche == true`. 2–4 gezielte Suchen zu aktuellen Themen/Formaten/Hashtags/News → quellenbelegtes `docs/trends.md`. **Signal, nicht Metrik:** harte Klick-/View-Zahlen liegen hinter Plattform-Analytics (kein OAuth) — nichts erfinden. Der Opus-`content-lead` liest nur den verdichteten Brief (Roh-Treffer bleiben auf Haiku). Nichtdeterminismus der Suche wird durch **Quelle + Datum** je Signal auditierbar gehalten (globale `coding.md`). |

## Bewusste Abweichungen vom Marketing-Muster

- **Reine Content-Fabrik, kein Vertrag stromabwärts.** Weil niemand SocialMedia read-only
  konsumiert, entfällt der ganze „bindender Vertrag + Slot-Contract"-Apparat. `content-plan.md`
  ist ein 1-Seiten-Rekord, kein eingefrorener Contract. Kein `HANDOVER.md`.
- **Kein `preview-builder`, keine `index.html`.** Die lesbare Fassung ist `posts.md` — Social-Posts
  brauchen keine gerenderte Seite.
- **Kein `gtm-planner`.** Go-to-Market gehört Marketing; SocialMedia erbt (falls vorhanden) den
  GTM-Plan read-only und leitet nur die Kanal-native Ausführung ab.
- **Kanäle als deklarative Datentabelle** statt fest im Agenten — die Erweiterbarkeits-Naht.
- **`content-lead` verzweigt nach `modus`:** `zulieferer` → Richtung aus `messaging-decisions.md`;
  `standalone` → Richtung selbst ableiten. Ein Input-Zweig, keine Architektur-Verzweigung.
- **Optionaler `trend-scout`** — Marketing hat keinen Web-Recherche-Agenten. Er kapselt die
  nichtdeterministische Websuche auf **Haiku** und hält den Opus-`content-lead` klein (der liest
  nur die destillierte `trends.md`, nicht die Roh-Treffer).

## Offener Punkt (bewusst vertagt)

- **Echtes Publishing ist nicht gebaut.** Die Fabrik liefert postbaren Content, sendet ihn aber
  nicht. Der Wachstumspfad: ein `publish`-Schalter (analog `modus`) + ein hartes Release-Gate
  **pro Post** (außenwirksam, irreversibel → immer Benedikts Freigabe, globale `security.md`) +
  OAuth-Token-Handling. Nachrüstbar als eigene Phase nach `uebergabe`, ohne die bestehende
  Architektur zu ändern.
- **Faktentreue / Compliance ist kein maschinelles Gate** (wie bei Marketing) — liegt auf dem
  Ideen-Gate + Benedikts finalem Blick.

## Was SocialMedia mit den anderen Abteilungen teilt (unverändert)

Single-Writer-State · Gate = Rücksprung (kein Inline-Halt) · deklarative State-Machine als MD ·
Handoff pro Phase · Destillat am Projektende · Modellstrategie (Opus/Sonnet/Haiku) · Verifikation
als Datei-Tatsache, nicht Behauptung · Werk pro Abteilung unter `<projektOrdner>/SocialMedia`.
