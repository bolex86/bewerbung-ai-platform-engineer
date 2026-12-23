# Marketing — lokale Regeln

Diese Abteilung **erbt** die globalen Regeln aus dem Root, in zwei Sorten (beide laden **nicht** auto):
- **Werk-Standards** — `../../../.claude/standards/` (`coding`, `testing`, `security`): der
  Orchestrator reicht den relevanten Standard gezielt an den Bau-Agenten weiter, für den er zählt.
- **Prozess/Governance** — `../../../.claude/process/` (`orchestrierung`, `architecture`,
  `documentation`, `produktidee`): der Orchestrator zieht daraus gezielt, was der Ablauf braucht.

Lokale Regeln hier **ergänzen** die globalen, überschreiben sie aber nie. Sie entstehen beim
Arbeiten via `librarian`-Destillat.

## Verbindliche Bezugsregeln (Kernstoff dieser Abteilung)

- **Ownership-Naht Marke:** DesignSystem besitzt die visuelle Marken-Mood; **Marketing besitzt
  Voice & Tone** (die verbale Stimme). Marketing erbt die Mood aus DesignSystems
  `design-decisions.md` **read-only** und erfindet sie nie neu. Widerspruch → Eskalation an CEO.
- **Ownership-Naht Content:** Marketing besitzt Messaging-Vertrag, GTM und produkt-gebundene Copy
  (Landing/Ad/E-Mail, inkl. **Paid-Ad-Copy**); **SocialMedia** besitzt kanal-native organische
  Posts + Publishing und erbt `messaging-decisions.md` **read-only**.
- **Slot-Contract statt DOM-Contract-Eigentum:** Marketing **konsumiert** DesignSystems/Development-
  DOM-Contract read-only und richtet die Copy an dessen Slots aus; **besitzt** aber den
  **Slot-Contract** (Copy-Slot-Liste + Längen) in `messaging-decisions.md`.
- **Statische Ansehbarkeit:** `Development/.claude/rules/static-site.md` — die Copy-Vorschau
  (`index.html`) muss ohne Konsolen-Fehler rendern; sie ist das Gate-2-Artefakt.

- **Marktanalyse als Signal:** Der optionale `markt-scout` liefert `docs/marktanalyse.md` mit
  **Quelle + Datum** je Befund (auditierbar trotz nichtdeterministischer Websuche). **Signal, nicht
  Metrik:** keine erfundenen Marktgrößen/-anteile. Er liefert nur den Ist-Zustand + Kommunikations-
  Lücken; die **Positionierungs-/Differenzierungs-Entscheidung** trifft der `marketing-lead`.

Solange keine eigenen lokalen Regeln entstanden sind, gelten diese Bezugsregeln + die globalen.

## Entstandene lokale Regeln

- Noch keine.
