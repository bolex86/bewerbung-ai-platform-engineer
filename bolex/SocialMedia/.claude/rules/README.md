# SocialMedia — lokale Regeln

Diese Abteilung **erbt** die globalen Regeln aus dem Root, in zwei Sorten (beide laden **nicht** auto):
- **Werk-Standards** — `../../../.claude/standards/` (`coding`, `testing`, `security`): der
  Orchestrator reicht den relevanten Standard gezielt an den Bau-Agenten weiter, für den er zählt.
- **Prozess/Governance** — `../../../.claude/process/` (`orchestrierung`, `architecture`,
  `documentation`, `produktidee`): der Orchestrator zieht daraus gezielt, was der Ablauf braucht.

Lokale Regeln hier **ergänzen** die globalen, überschreiben sie aber nie. Sie entstehen beim
Arbeiten via `librarian`-Destillat.

## Verbindliche Bezugsregeln (Kernstoff dieser Abteilung)

- **Reine Content-Fabrik:** SocialMedia liefert Dateien, **postet nicht**. Keine außenwirksame
  Aktion in der Pipeline, keine Secrets/OAuth. Käme je echtes Publishing, bräuchte es ein
  Release-Gate **pro Post** mit Benedikts Freigabe (globale `security.md`).
- **Kanäle sind Daten:** `kanaele-sind-daten.md` — Kanäle leben in `platform-constraints.json`,
  nicht im Agenten-Code. Neuer Kanal = neue Zeile.
- **Plattform-genaue Zählung:** `zeichenzaehlung.md` — Zeichen werden so gezählt, wie die Plattform
  zählt (weighted), per Skript, nie vom Modell geschätzt.
- **Trend-Recherche als Signal:** Der optionale `trend-scout` liefert `docs/trends.md` mit **Quelle
  + Datum** je Signal (auditierbar trotz nichtdeterministischer Websuche). **Signal, nicht Metrik:**
  keine erfundenen Klick-/View-Zahlen — belastbare Plattform-Metriken hat die Content-Fabrik nicht.
- **Ownership-Naht Content:** Marketing besitzt Positionierung/Voice/Messaging; **SocialMedia
  besitzt kanal-native organische Posts + Hashtag-/Mention-Taktik**. Bei `zulieferer` erbt
  SocialMedia `messaging-decisions.md` **read-only** und erfindet die Richtung nicht neu.
  Widerspruch → Eskalation an CEO.

Solange keine eigenen lokalen Regeln entstanden sind, gelten diese Bezugsregeln + die globalen.
