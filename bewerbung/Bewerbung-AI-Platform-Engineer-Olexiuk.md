Benedikt Olexiuk

Universität St.Gallen (HSG)

23. Dezember 2026

**AI Platform Engineer (m/w/d) – interne Bewerbung**

Liebes Team «KI-Souveränität»

Für unser Entwicklungsteam IT-AM habe ich einen Piloten umgesetzt: Über Tags an einem Work Item in Azure DevOps starten KI-Agents, die die Änderung planen und programmieren, bis ein geprüfter Pull Request bereitliegt. Manches, was das Teilprojekt «KI-Souveränität» für die ganze Universität aufbauen will, habe ich dort im Kleinen schon angepackt. Daran möchte ich mitarbeiten, und deshalb bewerbe ich mich gerne als AI Platform Engineer.

Der Pilot läuft lokal auf Kubernetes in Docker Desktop. Jeder Agent arbeitet in einem eigenen Job, ausgerollt mit Helm. Den Ablauf steuert ein fest programmiertes Skript ohne KI. Jede Rolle hat eigene Rechte, und der Netzwerkzugriff ist begrenzt. Jeder Kommentar eines Agents weist Tokens und Kosten aus. Pläne gibt ein Mensch frei, und auch der Merge bleibt beim Menschen.

Ich treibe die Claude-Automatisierung in unserem Team voran und habe dafür zahlreiche Commands eingeführt, darunter `/bug-team` und `/story-team`: Ein starkes Modell plant und kontrolliert, schnellere Modelle schreiben Code und Tests. So kommt das teure Modell nur dort zum Einsatz, wo es zählt. Dazu kommt eine interne Applikation für das KI-Management, die ich selbst entwickelt habe.

Zurzeit arbeite ich an «Managed Agents», einer Plattform, auf der sich Agents zu Workflows verbinden lassen sollen. Das Konzept sieht einen zentralen Katalog für MCP-Server vor und eine Schicht, über die später Modelle weiterer Anbieter dazukommen können. Prompt Injection ist von Anfang an Teil des Bedrohungsmodells. An der BASTA! 2026 habe ich meinen Schwerpunkt auf AI Engineering gelegt. Privat entwickle ich BOLEX, ein Multi-Agenten-System auf Basis von Claude Code: Orchestratoren verteilen die Arbeit an spezialisierte Agents, und an festen Punkten entscheide ich über die Freigabe ([github.com/bolex86/bewerbung-ai-platform-engineer](https://github.com/bolex86/bewerbung-ai-platform-engineer)).

Seit Januar 2021 entwickle und betreibe ich an der HSG Anwendungen für über 10 000 Studierende und über 3 000 Mitarbeitende. Zu meinem Alltag gehören Container auf Kubernetes und OpenShift sowie CI/CD mit Azure DevOps. Die Produktion überwache ich mit Grafana und Prometheus, und ich leiste Bereitschaftsdienst. Den Betrieb kenne ich also aus eigener Erfahrung.

Ich bringe 16 Jahre Erfahrung mit C# und .NET mit. In den Betrieb offener Modelle auf eigener Infrastruktur will ich mich einarbeiten.

Gerne zeige ich euch den Piloten in einem persönlichen Gespräch.

Herzliche Grüsse

Benedikt Olexiuk
