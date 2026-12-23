# Globaler Standard: Testing & Selbstvalidierung

Kein Auto-Load mehr — der Orchestrator reicht diesen Standard gezielt an den Bau-Agenten weiter,
für den er zählt.

- **Behauptung ist keine Evidenz.** Ein Agent, der „Tests bestehen" oder „rendert sauber" sagt,
  beweist nichts. Wo ein Build/Test real ausführbar ist, wird er **real ausgeführt** — behauptetes
  Grün ohne Ausführung zählt nicht.
- **Wer Code schreibt, schreibt seine Tests mit.** Testautorschaft ist keine eigene Rolle. In
  Development heißt das: `backend` besitzt Unit- und Integrationstests, `frontend` besitzt
  Komponententests und die E2E-Suite. Beide führen ihren Lauf real aus und legen den Log ab.
- **Selbstvalidierung durch den Bau-Agenten:** Jeder Agent prüft seinen **eigenen** Output, bevor er
  ihn zurückgibt (`coding.md`: Selbstvalidierung), und meldet das Ergebnis im `## ERGEBNIS`-Block
  (was geprüft, welches Resultat). Kein separater Verifikations-Agent, kein maschinelles Prüf-Gate
  als Firmen-Pflicht.
- **Abteilungen mit echter Test-/Build-Suite** (z. B. Development) koppeln ihren eigenen
  Phasenübergang an real ausgeführtes, grünes Ergebnis — das definiert die jeweilige Abteilung in
  ihrem Workflow, nicht dieser globale Standard.
- **Abteilungen ohne maschinelle Suite** (z. B. DesignSystem, Marketing) tragen die Qualität über
  die **Selbstvalidierung der Bau-Agenten** + das **Kunden-Gate**. Subjektive Qualität
  (Ästhetik, Überzeugungskraft, Markenfit) trägt ohnehin nur der Kundenblick.
- **Nachbessern statt Kreisen:** Findet ein Agent bei der Selbstvalidierung einen Fehler, bessert er
  nach und meldet ihn. Bleibt es nach einem ehrlichen zweiten Anlauf rot → Eskalation an Benedikt,
  kein endloses Schleifen.
