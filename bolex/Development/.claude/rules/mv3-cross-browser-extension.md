# Lokale Regel: MV3 Cross-Browser Extension — Manifest, No-Service-Worker, Least Privilege

Appliziert auf alle Desktop-Browser-Extensions, die Manifest V3 (Chrome, Firefox, Edge) unterstützen sollen.

## Architektur: kein Background/Service-Worker

**Entscheidend:** Keine persistente Background-Worker oder Service-Worker. Das ist die größte Chrome↔Firefox-MV3-Divergenz an der Wurzel.

- Zustand lädt im **Popup-Kontext**, nicht im Worker.
- Messaging + Page-Injection erfolgt per Content-Script + `chrome.runtime.sendMessage()`.
- Vorteile: Single-Datei-Manifest (bis auf Browser-Varianten), Debugging lokal, keine Lifecycle-Komplexität.

## Manifest: eine Codebasis, Browser-Varianten per Build

**Nicht:** drei separate Manifeste per Hand.
**Sondern:** eine Codebasis (`manifest.chrome.json`, `manifest.firefox.json`) aus einem Template generiert:

```javascript
// build/build.mjs (esbuild) erzeugt beide Varianten
const chromeManifest = { /* ... */ };
const firefoxManifest = { ...chromeManifest, browser_specific_settings: { gecko: { id, strict_min_version } } };
fs.writeFileSync('dist/manifest.chrome.json', chromeManifest);
fs.writeFileSync('dist/manifest.firefox.json', firefoxManifest);
```

**API-Shim:** `const browser = (globalThis.browser ?? globalThis.chrome)`
— minimale Typisierung, keine `@types/chrome`-Dependenz nötig (Ambient-Interfaces in Projekt).

## Content-Script-Injection: func vs. files Semantik

**Kritisch:** `chrome.scripting.executeScript({func})` stringifiziert die Funktion — **Closure geht verloren**.

### Folge: externe Bibliotheken nur via `{files}` injizierbar

```javascript
// FALSCH — würde scheitern:
chrome.scripting.executeScript({
  func: () => {
    // import Readability from '@mozilla/readability';  ← nicht möglich, Closure weg
    // readability() ← undefined
  }
});

// RICHTIG — separate Content-Script-Datei:
// src/content/extract.content.ts
import Readability from '@mozilla/readability';
export function safeExtract() { /* ... */ }

// im Popup:
chrome.scripting.executeScript({
  files: ['src/content/extract.content.ts'],  // per esbuild zu IIFE gebündelt
});
```

Das erzwingt eine **selbst-enthaltene Content-Script-Architektur** (keine Imports über Bundle-Grenzen hinweg).

Daten kommen nur als serialisierbare Primitive zurück (via `chrome.runtime.onMessage`).

## Permissions: Least Privilege + no host_permissions

**Pflicht:**
- `activeTab` — Zugriff nur auf aktive Seite
- `scripting` — Content-Script-Injection
- `storage` — Optional-UI-State (z. B. Zusammenfassungs-Länge), **nicht** Nutzer-Daten

**Nicht:**
- `host_permissions` — keine breitflächigen Seiten-Zugriffe
- `webRequest` / `webRequestBlocking` — kein Request-Interception
- `clipboardWrite` (Chrome) / `clipboardWrite` (Firefox optional für echten Release)

Das minimiert Nutzwarn-Fenster im Store und schafft Vertrauen (Datenschutz-Kernprinzip).

## Implementation Checklist

- [ ] Manifest-Generator im Build (nicht per Hand)
- [ ] API-Shim + Ambient-Types (keine `@types/chrome`)
- [ ] Content-Script als separate, in sich geschlossene Datei (esbuild IIFE)
- [ ] Messaging nur mit Primitiven (keine Funktionen, keine Closures)
- [ ] Storage nur für Settings, nicht Inhalte
- [ ] Permissions im manifest explizit minimal (Reviewer-Gate)

## Cross-Browser Runtime Verification

**Entscheidend:** Kein Browser ist unterstützt, solange er nicht **im echten Runtime end-to-end verifiziert** wurde.

Das heißt:

- **Jeder deklarierte Ziel-Browser muss getestet werden im echten Browser**, nicht nur per Chromium-Headless oder Code-Review.
- **Kritischer Pfad: Content-Script → Popup-Empfang.** Die Messaging-Kette ist wo Browser-Divergenzen entstehen:
  - Chrome/Edge: `chrome.runtime.onMessage` zuverlässig (Content-Script-Sandbox → Background/Popup)
  - Firefox/Gecko: Xray-Vision (gleich), aber Messaging-Fehler können durch Drittanbieter-Extensions (z. B. Sicherheits-Extensions) oder Nutzerprofil-Einstellungen verursacht werden
- **Vor Release:** Echte Playwright-Firefox-Session (oder `web-ext run`) mit echter Popup-Interaktion; nicht nur Main-World/jsdom-Mocks.
- **Ehrlichkeits-Vermerk:** Falls ein Ziel-Browser nicht vollständig verifiziert ist, **dokumentieren als „experimentell / unverifiziert"** in README/CHANGELOG/INSTALL. Nicht geheim halten.

## Security-Prüfung vorm Release

1. `npm audit --omit=dev` — nur Bundle-Deps, nicht Dev-Toolchain
2. Kein `innerHTML` im Eigencode (nur `textContent` / `createElement`)
3. Keine Netzwerk-Calls (kein `fetch`/`XMLHttpRequest` ohne explizit dokumentierte Begründung)
4. **Runtime Verification pro Browser:** Firefox `gecko.id` + `strict_min_version` korrekt gesetzt (Manifest-Check) PLUS echte Gecko-Runtime-Verifikation des Popup-Messaging (nicht nur Code-Inspection)
5. Dokumentierte Sicherheits-Extensions im Nutzerprofil (z. B. Browserschutz-Tools) können Messaging stören — diese Kompatibilität gehört auf die Kundenverantwortung, aber die Verifikation muss mit einem **sauberen Profil** erfolgt sein
