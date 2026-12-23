# Lokale Regel: E2E mit echter Interaktion und Zustandsabfrage

Appliziert auf Playwright- (oder vergleichbare) E2E-Suiten für UI mit Klick- und Überlagerungsrisiko.

## Interaktion

- Klicks per echter Nutzeraktion (`click`/Pointer am Element), nicht per `dispatchEvent('click')`. `dispatchEvent` umgeht Hit-Test und Überdeckung und kann einen Pfad grün melden, den ein Nutzer nicht erreicht.
- Für kritische Bedienelemente zusätzlich ein `elementFromPoint`-Beweis: das Ziel-Element ist an seiner Mittelposition tatsächlich oben.
- Überdeckungsprüfungen müssen **Teil der Verify-Kette** sein. Ein Skript, das nur manuell läuft, schützt nichts.
- Touch-Ziele mit Mindestgröße prüfen, wo Touch-Bedienung vorgesehen ist.

## Warten

- Feste Wartezeiten (`waitForTimeout`) durch Zustandsabfragen ersetzen (`expect.poll`, Zustandsflags, auf ein sichtbares Ergebnis warten). Feste Wartezeiten sind eine Flake-Quelle und verdecken Timing-Fehler.

## Timeouts

- Ein erhöhter Timeout für eine einzelne Testdatei ist ein Flake-Signal. Ursache benennen und, wo möglich, ein eigenes Projekt oder eine globale Einstellung für die Suite nutzen, statt eine Einzeldatei heimlich zu verlängern.
