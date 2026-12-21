# Swordly

3D-Browserspiel mit Schwertern und Dreizacken, gebaut mit Three.js (r128, per CDN).

## Entwicklung

Voraussetzung: Node.js ≥ 20. Es gibt keine npm-Abhängigkeiten, `npm install` ist nicht nötig.

```bash
npm run dev     # baut, beobachtet src/ und startet http://localhost:8000
npm run build   # baut nach dist/
```

## Projektstruktur

```
src/
  index.html          HTML-Gerüst (Platzhalter <!-- build:css --> / <!-- build:js -->)
  styles/NN-*.css     Styles, werden in Dateinamen-Reihenfolge zusammengefügt
  js/NN-*.js          Spiel-Code, in Dateinamen-Reihenfolge zusammengefügt
scripts/build.mjs     Build ohne Abhängigkeiten: bündeln, Syntax prüfen, Hash-Dateinamen
wrangler.jsonc        Cloudflare-Konfiguration (statische Assets aus dist/)
.github/workflows/    Build bei jedem Push/PR, Deployment bei Push auf main
```

Die JS-Module teilen sich **einen gemeinsamen Scope**: Der Build fügt sie in einen einzigen Block zusammen, so wie es vorher im Inline-Script war. Konstanten und Funktionen aus früheren Dateien sind also in späteren direkt verfügbar. Die Nummer im Dateinamen bestimmt die Reihenfolge. Neue Dateien bekommen deshalb eine passende Nummer.

| Datei | Inhalt |
| --- | --- |
| `01-utils` | Hilfsfunktionen |
| `02-renderer` | Renderer, Szene, Kamera, Licht, Geometrien |
| `03-env-textures` | Canvas-Texturen der Umgebungen |
| `04-env-props` | Instanzen-Batches, Feuer, Rauch, Partikel, Himmel, Bausteine |
| `05-env-scenes` | Schauplätze (Kolosseum, Wüste, Dorf, Burg, …) |
| `06-equipment` | Rüstung, Figuren |
| `07-weapons` | Waffen inkl. Dreizack |
| `08-entities` | Spieler, Verbündete, Gegner |
| `09-animation` | Posen und Animation |
| `10-combat` | Angriff, Schaden |
| `11-specials-effects` | Spezialangriffe, Pfeile, Effekte |
| `12-input` | Tastatur, Maus, Touch |
| `13-update` | Update-Logik pro Frame |
| `14-enemy-types` | Gegnertypen |
| `14a-bosses` | Boss-Angriffe: Bodenstampfer, Sturmangriff, Wachen rufen, Zorn |
| `15-fortress` | Festung |
| `15a-blades` | Schwertkräfte (Feuer, Eis, Zauber, Blitz) |
| `15b-loot` | Beute: Münzen, Schatztruhen |
| `15c-relics` | Relikte: dauerhafte Sondereffekte für einen Durchlauf |
| `15d-checkpoints` | 3 Leben, versteckte Checkpoints alle 5–10 Level, Neustart am Checkpoint |
| `16-waves` | Nachschub-Wellen |
| `17-level-flow` | Level-Ablauf, Händler |
| `18-audio` | Synthetischer Ton (Web Audio) |
| `18a-feats` | Kampf-Ansagen (Mehrfachsiege, Serien), Rekorde und Erfolge, gespeichert im `localStorage` |
| `19-pause` | Pause |
| `20-loop` | Game-Loop |

## Steuerung

| Aktion | Tastatur / Maus | Touch |
| --- | --- | --- |
| Bewegen | WASD / Pfeiltasten | Joystick links |
| Angreifen | Mausklick / J | Schwert-Taste |
| Blocken (halten) | Rechtsklick / Shift / K | Block-Taste |
| Ausweichen | Leertaste | Rolle-Taste |
| Spezialangriffe | Q Feuer · E Wirbel · R Frost | Fähigkeits-Tasten |
| Festung | B | Festungs-Knopf |
| Pause | P / Esc | Pause-Knopf |

## Deployment (Cloudflare Workers)

Bei jedem Push auf `main` baut GitHub Actions das Spiel und deployt `dist/` mit `wrangler deploy` als Worker `swordly`. Pull Requests werden nur gebaut.

Einmalig einzurichten unter **GitHub → Settings → Secrets and variables → Actions**:

| Secret | Wert |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | API-Token mit der Vorlage **„Edit Cloudflare Workers“** (Cloudflare-Dashboard → My Profile → API Tokens) |
| `CLOUDFLARE_ACCOUNT_ID` | Account-ID (Cloudflare-Dashboard → Workers & Pages, rechte Seitenleiste) |

Danach ist das Spiel unter `https://swordly.<dein-subdomain>.workers.dev` erreichbar. Eine eigene Domain lässt sich im Cloudflare-Dashboard beim Worker hinterlegen.
