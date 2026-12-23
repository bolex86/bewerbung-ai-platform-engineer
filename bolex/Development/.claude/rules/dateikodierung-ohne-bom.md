# Lokale Regel: Dateikodierung ohne BOM

Appliziert auf alle Projekt-Dateien, die von Werkzeugen oder Tests gelesen werden (JSON, Konfigurationsdateien, Skripte, Fixtures).

## Regel

- Dateien ohne UTF-8-BOM speichern. Ein BOM in JSON macht die Datei formal ungültig, auch wenn einzelne Parser tolerant sind.
- Editoren und Schreib-Werkzeuge so einstellen, dass sie kein BOM setzen. Nach größeren Schreibvorgängen per Prüfung die Kodierung kontrollieren (erstes Byte `EF BB BF` darf nicht vorkommen).
- Eine ungewollte Kodierungsänderung im Diff ist ein Befund, auch wenn die Tests grün sind. Sie wird im Review gemeldet und bereinigt.
- Gepflegte Hygiene-Einträge (z. B. Keystore-Muster `*.jks`, `*.keystore` in der `.gitignore` der Wurzel) gehören in die Root-`.gitignore`, nicht nur in eine Unterordner-`.gitignore`, sobald ein Signierungsschlüssel im Projekt entstehen kann.
