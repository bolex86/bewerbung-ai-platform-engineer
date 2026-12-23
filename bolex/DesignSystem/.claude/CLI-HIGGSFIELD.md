# Setup: Higgsfield-CLI (Bildgenerierung fürs DesignSystem)

Wie der `image-producer` an Higgsfields Bild-Generierung kommt. **Einmalige** Einrichtung durch
Benedikt; danach nutzt der Agent die CLI automatisch. Prozesswissen — lädt nicht auto.

> **Umstellung 2026-08-15:** Higgsfield wird **nicht mehr über einen MCP-Server** angebunden,
> sondern über die **`higgsfield`-CLI + die `higgsfield-*`-Skills**. Der frühere MCP-Endpoint
> (`https://mcp.higgsfield.ai/mcp`) ist aus `.mcp.json` entfernt. Nur noch die Bild-Generierung
> ist für das DesignSystem relevant.

## Was Higgsfield ist (Stand 2026-08)
KI-Bild- **und** Video-Generierung mit 15–30+ Modellen in einem Workspace (u. a. Soul, Flux,
Nano Banana Pro, GPT Image, Seedream), Bilder bis 4K. **Wir nutzen nur die Bild-Generierung** —
Video ist bewusst out of scope (Mocks sind statisches HTML).

## Anbindung

Higgsfield stellt ein **CLI** bereit (`higgsfield …`), das der `image-producer` per `Bash`
aufruft. Die Skills unter `.agents/skills/higgsfield-*` kapseln das Modell-/Prompt-Wissen; für die
reine Bild-Erzeugung genügt `higgsfield generate create <modell> --prompt "…" … --wait --json`.

Authentifizierung läuft über den **Higgsfield-Account (`higgsfield auth login`)** — **keine**
API-Keys, die man im Repo verwalten müsste (passt zu `.claude/standards/security.md`).

### Schritte (durch Benedikt, einmalig)
1. **Account/Plan anlegen** unter `cloud.higgsfield.ai` (E-Mail/Google/Apple/Microsoft). Ein
   Plan mit Credits ist nötig — Generierung kostet Credits (free-Plan: ~10 Credits).
2. **CLI installieren** (falls `higgsfield` nicht auf `$PATH` ist). In dieser Session als
   Shell-Befehl mit vorangestelltem `!`:
   ```
   ! curl -fsSL https://raw.githubusercontent.com/higgsfield-ai/cli/main/install.sh | sh
   ```
3. **Authentifizieren** (interaktiv, einmal bestätigen):
   ```
   ! higgsfield auth login
   ```
   Credentials bleiben bei Higgsfield; Claude sieht nur die CLI-Ausgaben (Job-Status + Result-URL).
4. **Prüfen:**
   ```
   ! higgsfield account status
   ```
   muss einen aktiven Account zeigen (nicht `Session expired` / `Not authenticated`).

## Betrieb & Grenzen
- **Bild, nicht Video:** der `image-producer` ruft gezielt ein **Bild**-Modell auf
  (Default `gpt_image_2`; Modell-Wunsch aus dem Bildplan hat Vorrang). Video-Modelle ignoriert er.
- **Result-URL → Datei:** `generate create … --wait --json` blockiert bis fertig und gibt die
  Result-URL aus; der `image-producer` lädt sie per `Bash` (`curl -L`) nach `assets/generated/`.
- **Session-gebunden:** der `auth login` gilt für die interaktive Session (Benedikt dabei) — nicht
  für Cron/headless. Für den synchronen BOLEX-Betrieb unkritisch.
- **Graceful ohne Account:** ist die CLI nicht installiert / nicht eingeloggt (`account status`
  scheitert), gibt der `image-producer` sauber `STATUS: übersprungen` zurück; der `mockup-designer`
  fällt auf Platzhalter zurück und der Auftrag läuft weiter (`rules/bildgenerierung.md §5`).
- **Kosten/Freigabe:** Generierung verbraucht Credits und ist ein externer Call → über die
  GATE-1-Freigabe des Bildplans abgedeckt (`rules/bildgenerierung.md §7`).

## Quellen
- [Higgsfield CLI](https://higgsfield.ai/cli) · Skills: `.agents/skills/higgsfield-generate/SKILL.md`
