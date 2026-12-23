# Globale Regel: Produktidee pro Auftrag

Verbindlich für **alle** Abteilungen.

- **Höchstens eine Produktidee pro Auftrag.** Gibt es eine, liegt sie als **eine** Datei im
  Auftragsordner: **`<projektOrdner>/produktidee.md`** (nicht im `abteilungsOrdner` einer Abteilung —
  sie gehört dem Auftrag als Ganzes).
- **Lesen, wenn vorhanden — sonst nicht.** Jede Abteilung (konkret: ihr Lead-/Erst-Agent —
  `product-manager`, `design-lead`, `marketing-lead`) prüft zu Beginn, ob `<projektOrdner>/produktidee.md`
  existiert. **Existiert sie → read-only als Produktvision heranziehen** und den eigenen Brief daraus
  destillieren. **Existiert sie nicht → ohne sie starten** (der Auftrag beginnt dann allein aus der
  Auftragsbeschreibung). Kein Fehler, wenn sie fehlt.
- **Read-only, niemand ändert sie.** Die Produktidee ist Eingabe, kein Arbeitsdokument. Keine
  Abteilung und kein Agent editiert `produktidee.md`. Widersprüche/Lücken → als offenen Punkt
  melden bzw. an den CEO eskalieren, nicht still umschreiben.
- **Herkunft & Ablage.** Der CEO befördert die Idee bei Auftragsstart aus der Vorstufe
  (`produktideen/produktidee-<slug>.md`, erstellt via `/produktidee`) in den `projektOrdner`
  (siehe CEO-`CLAUDE.md` §4). Abteilungen lesen nie selbst in `produktideen/` — sie sehen nur die
  eine Datei im Auftragsordner.
- **Verhältnis zu abgeleiteten Artefakten.** Aus der Produktidee entstehen die eigenen Brief-/
  Vision-Dokumente der Abteilungen (z. B. Development `docs/product.md`, DesignSystem/Marketing
  `docs/brief.md`). Diese abgeleiteten Dokumente sind maßgeblich für die weitere Pipeline; die
  `produktidee.md` bleibt die read-only Quelle dahinter.
