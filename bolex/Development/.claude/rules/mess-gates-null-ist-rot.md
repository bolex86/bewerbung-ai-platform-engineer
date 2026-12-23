# Lokale Regel: Mess-Gates ohne Messwert sind rot, nie grün

Appliziert auf alle automatisierten Messungen (Kontrast, Pixel-/Layout-Vergleiche, Performance-Messungen), die ein Gate bilden.

## Kernregel

- Ein Check, der **keinen Messwert** liefert (`null`, `NaN`, leere Auswahl, 0 Pixel im Zielbereich), ist **rot**. Es gibt keinen Fall, in dem ein fehlender Messwert als bestanden zählt.
- Ein Messwert von `0` ist ein echter Messwert und kein Ersatz für „nicht gemessen“. Vor der Bewertung prüfen, ob die Messung überhaupt die gewünschte Fläche getroffen hat (z. B. existieren Pixel der Zielfarbe?).
- Messfixtures so wählen, dass das Ziel **tatsächlich** getroffen wird. Die Fixture-Position darf nur verändert werden, um die Messbarkeit herzustellen, nicht um einen Wert zu verbessern. Kandidatenproben (mehrere Positionen) dokumentieren, inklusive der Positionen, die `null` lieferten.

## Informative Gates (`gating: false`)

- Ein nicht-gatender Check ist **sichtbar** zu führen: Verfehlen wird als eigener Befund in der Zusammenfassung geführt, nicht verschluckt.
- Die Gesamtausgabe darf nie „GRÜN“ schreiben, wenn ein informativer Check verfehlt oder ungemessen ist. Gesamtstatus und Einzelbefunde getrennt ausweisen.
- Verfehlte Grenzen werden im Bericht als **verfehlt/offen** geführt, nicht als bestanden. Die Entscheidung (Grenze definieren oder Ursache beheben) gehört dem Verantwortlichen, nicht der Messung.

## Verboten

- Grenzen oder Toleranzen anpassen, um ein rotes Gate grün zu bekommen.
- Einen fehlschlagenden E2E- oder Visual-Test abschwächen, statt den Befund zu melden und zu eskalieren.
