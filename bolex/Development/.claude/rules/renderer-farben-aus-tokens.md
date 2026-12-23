# Lokale Regel: Renderer-Farben aus der Token-Quelle, mit Sync-Test

Ergänzt `design-tokens.md`. Appliziert auf 3D-/Canvas-/SVG-Renderer, die Farben als Konstanten im Code halten.

## Regel

- Farben im Renderer nicht als Hex-Literale kopieren. Entweder zur Laufzeit aus der Token-Quelle lesen (wie es bei anderen Renderer-Teilen bereits geschieht), oder per Build-Skript eine generierte Farbdatei erzeugen, die nicht von Hand editiert wird.
- Gleiche Konstante an mehreren Stellen: zusammenführen, nicht duplizieren. Duplikate driften beim Token-Wechsel still auseinander.
- Kommentare wie „aus Tokens“ nur schreiben, wenn es eine technische Kopplung gibt.
- **Architekturtest**: jede Hex-Farbe im Renderer-Ordner muss in der Token-Quelle vorkommen. Ein Token-Wechsel ohne Renderer-Nachzug wird damit rot, bevor eine Messrunde verbrannt wird.
- Ein Token-Wechsel gilt als Änderung mit Kontrast-Re-Check (siehe `design-tokens.md`) und mit Szenen-/Visual-Lauf.
