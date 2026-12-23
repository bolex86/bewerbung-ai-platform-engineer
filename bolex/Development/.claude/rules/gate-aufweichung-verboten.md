# Lokale Regel: Gates nicht aufweichen, Ursache lösen

Appliziert auf alle Qualitätsgates (Lint-Limits, Architekturregeln, Tests, Messungen, Bundle-Prüfungen).

## Regeln

- **Limit nicht anheben**, um ein Gate grün zu bekommen (z. B. Zeilen- oder Komplexitätsgrenzen). Stattdessen den Code entlasten: Klebelogik in reine, getestete Funktionen auslagern.
- **Rot bleibt rot**, bis die Ursache behoben ist. Ein fehlschlagender Test wird nicht umgeschrieben, um die Lücke zu verstecken. Der Befund wird gemeldet und eskaliert.
- Eine Ausnahme ist nur mit **Begründung und Pinning** zulässig (Pfad, exaktes Muster oder Regel, erwartete Anzahl). Pauschale Ausnahmen sind verboten.
- Ein Gate, das eine neue Regel einführt, bekommt eine **Negativprobe**: ein absichtlich verletzender Fall, der rot werden muss. Ohne Negativprobe ist die Regel nicht belegt.
- Wenn Architektur- oder Produktentscheidungen fehlen, um ein Gate zu erfüllen, wird das als offene Entscheidung ausgewiesen, nicht durch eine Lockerung geschlossen.
