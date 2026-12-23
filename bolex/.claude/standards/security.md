# Globale Regel: Security

- **Keine Secrets im Klartext** in Code, State, Handoffs oder Commits.
- **OWASP-Grundlagen** gelten für jeden ausgelieferten Dienst (Injection, AuthN/AuthZ,
  sichere Defaults, Input-Validierung).
- **Least Privilege:** Agenten und Dienste erhalten nur die Rechte, die sie brauchen.
- **Security-Gate vor Release:** Der Security-Agent prüft, bevor ausgeliefert wird;
  ungelöste kritische Findings blockieren das Release-Gate.
- **Außenwirksame Aktionen** (Deployment, Versand, Veröffentlichung) brauchen immer die
  Freigabe von Benedikt.
