# Lokale Regel: Bundle-Ausnahmen exakt pinnen, nicht pauschal erlauben

Ergänzt `security-audit-npm.md` (Dev- vs. Bundle-Findings). Appliziert auf jedes Prüfskript, das das ausgelieferte Bundle nach verbotenen Mustern durchsucht (z. B. `fetch(`, `https://`, Tracking-Namen).

## Regel

- Eine Ausnahme ist **Datei-Regex + exaktes Muster + Trefferzahl + Begründung**. Nie nur „Muster X in Datei Y erlaubt“.
- Die erwartete Trefferzahl wird gepinnt. Weicht sie ab, schlägt das Gate an, auch wenn der neue Treffer harmlos aussieht. Ein neuer Aufruf im Haupt-Chunk ist damit sichtbar.
- Ausnahmen so eng wählen, dass ein **eigener** Aufruf des Codes nicht still unter die Ausnahme fällt. Beispiel: Ein Muster wie `fetch(` im Haupt-Chunk, in dem der gesamte Eigencode landet, ist zu breit, wenn es nur für Framework-Helfer gedacht ist. Besser: die konkreten Framework-Muster (z. B. Modul-Preload-Helfer, Plugin-HTTP-Adapter) einzeln erlauben, jeweils mit Trefferzahl.
- Jede Ausnahme in der Prüfdatei kommentieren: Herkunft (Bibliothek/Build-Werkzeug), warum harmlos, welche Trefferzahl erwartet wird.
- Eine Ausnahme, die die Prüfung lockert, im Review ausdrücklich als Lockerung kennzeichnen, auch wenn sie dokumentiert ist.
- Ergänzend zur statischen Prüfung eine Laufzeitprüfung (Netzwerk-Requests im E2E) nennen. Sie ersetzt die statische Prüfung nicht, weil nicht alle Pfade im Test laufen.
