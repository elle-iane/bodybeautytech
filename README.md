# Life imitates Art – Research Journal

Research Journal for my Master's thesis in the Joint Master **Digital Communication and Creative Media Production** (FHGR × Universität Fribourg).

**Thesis:** *Life imitates Art: An AR Mirror for Hairstyle Consultations*: AI-generated hairstyle images at the hairdresser, with a camera-based AR mirror that realistically projects existing hairstyles and is built into the consultation. Theoretical focus: Jean Baudrillard and Walter Benjamin.

The site documents the process from the start. It began with three directions connecting body, beauty and technology (Selfie-Distortion, Nails as Interface, AI-Hairstyle); AI-Hairstyle was chosen on 20 November 2026.

**Live:** https://bodybeautytech.host.kuble.ai/

## Design: "Academic Maximalism"

Hyper-feminine maximalism in accents, headlines and graphics, while the research content stays clearly readable.

| Role | Colour | Hex |
|---|---|---|
| Base | Off-white / cream | `#FAF6F0` |
| Selfie-Distortion | Hot pink | `#FF3D8A` |
| AI-Hairstyle | Lime | `#C4F135` |
| Nails as Interface | Lavender | `#B8A5FF` |
| Text | Near-black | `#1A1A1A` |

Fonts (Google Fonts): **Unbounded** (headlines), **Inter** (body text), **Space Mono** (meta, tags, date stamps), **Caveat** (handwritten margin notes).

## Structure

```
index.html          Start page (thesis, project, origin, timeline)
log.html            Research log with filterable entries
assets/styles.css   All styles
assets/app.js       Interactions (glitch, countdown, filter, extras)
favicon.svg         Favicon
```

Pure HTML, CSS and JavaScript. No framework, no build step.

## Extras (bottom right on the page)

- **Musik**: a Y2K chill loop generated live in the browser with the Web Audio API (no audio file). Never starts on its own.
- **Glitzer**: a sparkle trail behind the mouse that keeps twinkling when the cursor stands still.
- **Klick**: a short "pling" on every click.
- **Maus**: cursor shape: normal, star, heart or flower.

Pointer-only extras are hidden on touch devices. With "reduce motion" enabled, animations and the sparkle trail are off.

## Adding a log entry

In `log.html`, copy an existing `<article class="log-entry">` block and paste it at the top of the list:

- `data-topic` = `selfie`, `nails`, `hair` or `meta`
- Add the class `is-planned` for upcoming entries

## Run locally

Open `index.html` in a browser. That's it.

---

© 2026 Eliane Rüttener
