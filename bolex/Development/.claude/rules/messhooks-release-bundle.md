# Lokale Regel: Messhooks nie im Release-Bundle (statischer Platzhalter-Import)

Appliziert auf Projekte mit Mess-, Debug- oder Diagnose-Hooks (z. B. `window.*`-Objekte für Messläufe), die nur im Mess-Build existieren dürfen.

## Nicht so

```typescript
// FALSCH: Record-Lookup mit dynamischem Schlüssel.
// Der Bundler kann den measure-Zweig nicht eliminieren, der Chunk landet im Release-dist.
const LESEHOOKS = {
  measure: () => import('./f5-messung'),
  production: () => import('./f5-ohne-messung'),
};
await LESEHOOKS[import.meta.env.MODE]?.();
```

## So

- Der Modus wird **zur Build-Zeit** entschieden, nicht per Laufzeit-Lookup.
- Der Composition Root importiert statisch einen **Platzhalter** (`fN-messpfad`). Ein Vite-Plugin (oder gleichwertiger Build-Hook) leitet diesen Import nur im Mess-Modus auf den echten Mess-Chunk um. In allen anderen Modi zeigt er auf einen minimalen Stub.
- Der Composition Root bleibt damit verzweigungsfrei (Komplexitätsgrenze wird nicht angehoben).

## Pflicht-Gate im Build-Prüfskript

- Nach dem Release-Build prüfen: kein Mess-Chunk im `dist`, Stubs statt Mess-Code. Das Muster für Mess-Chunks muss Stubs und Ohne-Messung-Chunks **korrekt nicht** treffen.
- Gegenprobe im Test: ein Temp-Ordner mit einem bewusst eingeschleusten Mess-Chunk muss das Gate **rot** machen. Ohne Gegenprobe ist das Gate nicht belegt.
- Zusätzlich `window.<hook>`-Zuweisungen und Mess-Chunk-Namen im Release-`dist` per Grep prüfen.
