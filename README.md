# Swordly

3D-Browserspiel mit Schwertern und Dreizacken – läuft komplett im Browser, ohne Build-Schritt.

## Spielen

`index.html` im Browser öffnen. Three.js (r128) und die Schriften werden per CDN geladen, eine Internetverbindung ist also nötig.

Lokal mit Server (optional):

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

## Steuerung

| Aktion | Tastatur / Maus | Touch |
| --- | --- | --- |
| Bewegen | WASD / Pfeiltasten | Joystick links |
| Angriff | Mausklick / J | Schwert-Taste |
| Blocken | Rechtsklick / Shift / K (halten) | Block-Taste |
| Ausweichrolle | Leertaste | Rolle-Taste |

## Veröffentlichen

Über GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*. Das Spiel ist dann unter `https://georgeh87.github.io/swordly/` erreichbar.
