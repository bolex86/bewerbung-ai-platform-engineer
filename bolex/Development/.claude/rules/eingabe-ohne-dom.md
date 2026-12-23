# Lokale Regel: Eingabe-Schicht ohne DOM (Port in adapters/shared)

Appliziert auf Projekte mit Schichtung Domäne/Application/Adapter, bei denen Eingaben (Zeiger, Tastatur, Gesten) verarbeitet werden und die UI austauschbar bleiben soll.

## Regel

- Die Eingabe-Logik (Gesten, Werkzeuge, Steuerung) programmiert nur gegen einen **schmalen Port** (z. B. `ZeigerSenke` / `Zeiger`), der in `adapters/shared` liegt. Der Port enthält nur Primitive und Callbacks, keine DOM-Typen.
- Die DOM-Bindung (Listener registrieren, Event-Objekte in Port-Aufrufe übersetzen) liegt in der UI-Schicht (`ui-dom/...`). Die Verdrahtung im Composition Root ist eine Zeile ohne Verzweigung.
- Die Adapter-Schicht hat ein eigenes Typ-Setup oder einen Override, der DOM-Globals im Eingabe-Ordner verbietet.

## Maschinell absichern, nicht nur dokumentieren

- ESLint-Override für den Eingabe-Ordner: `no-restricted-globals` / Typ- und Member-Verbot für `window`, `document`, `HTMLElement`, `PointerEvent`, `WheelEvent`, `addEventListener` und ähnliche Namen.
- **Negativ-Fixture je Verbot**: pro verbotener Zeile eine Testdatei, die rot werden muss. Derselbe Text unter der UI-Schicht muss grün sein.
- Der Port selbst wird ebenfalls geprüft. Liegen mehrere Dateien in `adapters/shared`, die Regel auf eine **Datei-Whitelist** oder einen Ordner-Glob mit Ausnahmeliste setzen. Ein Ordner-Glob ohne Ausnahmeliste deckt nicht alle Port-Dateien ab, wenn der Ordner gemischte Inhalte hat.
- Die Abhängigkeitsregel (Querimporte Eingabe <-> UI verboten) bleibt zusätzlich aktiv.
- Keine eigene `tsconfig` nur für diese Prüfung, wenn ESLint-Override dieselbe Aussage liefert. Die Entscheidung dokumentieren, falls abweichend.
