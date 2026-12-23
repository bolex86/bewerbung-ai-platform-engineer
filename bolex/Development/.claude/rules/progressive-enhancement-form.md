# Lokale Regel: Progressive-Enhancement-Formular (novalidate-Entscheidung)

Appliziert auf Formulare, die mit `<form novalidate>` arbeiten (z. B. Custom-Validierung mit JS, Fallback auf HTTP-Submit).

## Das Problem: novalidate deaktiviert native Validierung

```html
<form action="mailto:..." novalidate>
  <input name="email" required>
</form>
```

Das HTML-Attribut `novalidate` deaktiviert die **native browser-basierte Pflichtfeld-Durchsetzung** (`required`). 

Im **No-JS-Fallback** greift dann `required` **nicht mehr** — das Formular lässt sich absenden, ohne dass Pflichtfelder gefüllt sind.

## Bewusste Entscheidung treffen

**Option A: novalidate entfernen**
- Native `required` bleibt aktiv im No-JS-Pfad.
- JavaScript-Validierung ergänzt mit besserer UX (dynamische Fehlerblöcke, Focus, ARIA).

```html
<form action="mailto:...">  <!-- kein novalidate -->
  <input name="email" required>
</form>
```

**Option B: novalidate behalten, Fallback dokumentieren**
- Custom-Validierung nur im JS-Pfad.
- No-JS-Seite akzeptiert Leerfeldabsendung (Formular-Aktion kann mailto oder HTTP-Submit sein, Fehlerprüfung obliegt dem Server oder dem Mail-Client).
- **Dokumentieren:** README + CONTENT.md + Code-Kommentar müssen erklären, warum dieser Fallback akzeptabel ist (z. B. "Ohne JS werden Pflichtfelder nicht geprüft, aber Mailentwurf öffnet — Nutzer sieht es selbst").

## Sicherheits-/Datenschutz-Aspekt

- **Mit `novalidate`:** DSGVO-Consent-Gate greift im No-JS-Pfad nicht → No-JS-User können absenden ohne Consent-Bestätigung (wenn native `required` auf der Consent-Checkbox hängt).
- **Review & Security müssen prüfen:** Ist das akzeptabel für den Anwendungsfall? (Bei `mailto:` ohne Serverübertragung oft ja, bei HTTP-POST eher nein.)

## Implementierung

- Code-Kommentar im Markup erklären, warum `novalidate` gesetzt ist.
- Tests: Prüfen, dass JS-Validierung läuft (✓); No-JS-Fallback dokumentieren (✗ oder ⚠ in CHANGELOG/README).
- Reviewer + Security benachrichtigen: `novalidate` ist kein Standard-Muster, muss extra Freigabe.
