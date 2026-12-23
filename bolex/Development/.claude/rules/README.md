# Development — lokale Regeln

Diese Abteilung **erbt** die globalen Regeln aus dem Root, in zwei Sorten (beide laden **nicht** auto):
- **Werk-Standards** — `../../../.claude/standards/` (`coding`, `testing`, `security`): der
  Orchestrator reicht den relevanten Standard gezielt an den Bau-Agenten weiter, für den er zählt.
- **Prozess/Governance** — `../../../.claude/process/` (`orchestrierung`, `architecture`,
  `documentation`, `produktidee`): der Orchestrator zieht daraus gezielt, was der Ablauf braucht.

Lokale Regeln hier **ergänzen** die globalen, überschreiben sie aber nie. Beispiele, die
hier landen könnten, sobald sie beim Arbeiten entstehen (via `librarian`-Destillat):

- projektübergreifende Stack-Präferenzen von Benedikt
- wiederkehrende Coding-Konventionen für dieses Team
- Bibliotheken, die bevorzugt / gemieden werden

Solange leer, gelten ausschließlich die globalen Regeln.
