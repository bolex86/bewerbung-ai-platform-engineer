# Lokale Regel: Verifikation von Referenz-HTML (Destillat ORDER-001-DS)

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus der
Verifikations-Phase von ORDER-001-DS (Librarian-Destillat — nur verhaltensänderndes Wissen).

## 1. Referenz-`src/` muss `html-validate:recommended` bestehen — von Anfang an

Prüft man `src/index.html` mit `html-validate:recommended`, lässt diese Preset drei Muster **nicht**
durch, die im Bau-Output leicht entstehen — der `system-builder` baut deshalb von Anfang an konform
(Selbstvalidierung, kein separater Auditor mehr):

- **`doctype-style`:** DOCTYPE muss großgeschrieben sein → `<!DOCTYPE html>`, nicht `<!doctype html>`.
- **`void-style`:** Void-Elemente **ohne** self-closing Slash schreiben → `<meta>`, `<link>`,
  `<input>`, `<img>` (nicht `<meta/>` …).
- **`no-inline-style`:** **keine** inline `style="…"`-Attribute — jede Deklaration als
  Utility-/Modifier-Klasse in die Komponenten-CSS (die Tokens konsumiert).

→ Der `system-builder` baut die Referenz-Galerie direkt so; spart einen Rework-Durchlauf.

## 2. html-validate/Playwright NICHT über den `.bin`-Shim mit `node` starten

Der Aufruf `node node_modules/.bin/html-validate …` scheitert mit einem `SyntaxError`, weil der
`.bin`-Eintrag ein **Shell-Shim** ist, kein JS. Ergebnis ist ein **falsches Rot** (Exit 1), das
wie ein Artefakt-Defekt aussieht.

→ Den **echten Entrypoint** aufrufen: `node node_modules/html-validate/bin/html-validate.mjs <datei>`
(bzw. `import { chromium } from '@playwright/test'` in einem `.mjs`-Skript). Ein roter Prüf-Lauf
ist erst dann ein Rework-Auslöser, wenn das Kommando selbst korrekt war — sonst zuerst das
Auditor-Kommando prüfen.
