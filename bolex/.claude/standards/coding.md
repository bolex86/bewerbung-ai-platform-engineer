# Globale Regel: Coding

Verbindlich für alle Abteilungen, die Code erzeugen (primär Development, DesignSystem).

- **Single Responsibility:** Ein Agent, eine Aufgabe. Kein Agent entwirft *und* codet *und* testet.
- **Kleine Kontexte:** Agenten erhalten nur die Dateien, die sie brauchen — nie das ganze Repo.
- **Keine fremden Dateien:** Ein Agent ändert ausschließlich Dateien in seiner Verantwortung.
- **Datei-basiert:** Ergebnisse liegen als Datei vor (Code, Markdown, JSON) — nie nur im Prompt.
- **Reproduzierbar:** Gleicher Input, gleicher Task → nachvollziehbares Ergebnis.
- **Selbstvalidierung:** Jeder Agent prüft seinen Output, bevor er ihn zurückgibt.
- **Konventionen des Zielprojekts** schlagen persönliche Vorlieben: neuer Code liest sich
  wie der umgebende Code (Benennung, Kommentardichte, Idiome).
