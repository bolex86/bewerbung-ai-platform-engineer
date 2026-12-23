# Regel: Kanäle sind Daten, nicht Code

**Geltung:** Alle Social-Aufträge; verbindlich für `content-creator`, `content-auditor`,
`librarian` und den Orchestrator.

## Kernprinzip

Ein Kanal (LinkedIn, X, Instagram, TikTok, Threads, …) ist eine **Datenzeile** in
`templates/platform-constraints.json` — **nie** eine Verzweigung im Agenten-Code oder ein fest
verdrahteter Name im Prompt. Agenten lesen die Registry und verhalten sich kanal-agnostisch.

## Was das konkret heißt

- **`content-creator`** liest die Registry, um je Kanal Ton (`tonHinweis`), Limits und `assetTyp`
  zu kennen. Er kennt **keinen** Kanal fest.
- **`content-auditor`** prüft `posts.json` gegen die Registry (Kanal-Existenz + Constraints). Ein
  Post zu einem Kanal **ohne** Zeile in der Registry ist ein **rot** (Kanal-Check), kein Sonderfall.
- **Neuer Kanal = neue Zeile.** Instagram/TikTok kommen als Zeile mit `assetTyp: "bild"`/`"video"`
  dazu; der Creator liefert dann automatisch Caption + `assetBrief`, der Auditor prüft den Textteil.
  **Keine** Agenten-Datei wird angefasst.
- **Der `librarian`** befördert einen bewährten neuen Kanal als Registry-Zeile, nicht als
  Agenten-Änderung.

## Warum

Erweiterbarkeit ohne Architektur-Bruch und ohne Token-Aufwand: Kanal-Wachstum ist eine
Daten-Änderung, die keinen der Agenten neu schreibt. Das hält die Abteilung leichtgewichtig und
verhindert, dass Kanal-Wissen über mehrere Prompts driftet (eine Quelle der Wahrheit).
