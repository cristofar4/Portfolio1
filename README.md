# Chris: portfolio

One page, eight scenes, fifteen real websites and a film. Built with Vite, GSAP, Lenis and WebGL.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # writes dist/
```

To put it online, import this repository at vercel.com. Vercel detects Vite, so there is nothing to configure.

## Change your details

Everything personal is in **`site.config.js`**: the giant word, your name, headline, intro and contact links.
A contact button appears for each one you fill in (WhatsApp, email, Instagram, X, LinkedIn, GitHub).
The contact box needs no server: it writes the visitor's answers into a WhatsApp message or an email, ready to send.
`needs` is the list of choices in it.

## Add or edit a website

1. Copy a block in **`src/projects.js`** and change the text. The order there is the order on the laptop. `playlist` and `tracks` further down control the other two sections.
2. Add its pictures in `public/media/<id>/`:

| File | Size | Where it shows |
| --- | --- | --- |
| `home.webp` | 1120 x 700 | playlist cover, poster |
| `sketch.webp` | 900 x 562 | pencil side of the poster |
| `strip.webp`, `strip-s.webp` | 1120 and 640 wide, any height | scrolling on the laptop |
| `phone.webp` | 420 wide, any height | phone in the write-up |
| `clip.mp4` | 1120 x 700, no sound | playlist and showreel |

3. Add one line to `src/data/media.json` with the picture sizes, the clip length (`dur`) and `glow`: nine colours, top to bottom, that the laptop screen throws on your face.

`concept: true` shows a "Concept" label. Use it for brands that are invented.

## Photos

Each portrait in `public/me/` is a cut-out (`hedge.webp`) plus a normal map (`hedge-n.webp`) that says which way every
part of the surface faces. `src/lib/studio.js` moves real lights around it, so the photo itself is never repainted.
The lighting setups are in `MODES` at the top of that file. After changing one, refresh the frozen versions used when WebGL is off:

```bash
npm run dev
node tools/stills.mjs      # needs Playwright
```

## The film

It opens from the play button on the first screen and from its own section above the footer. Phones held upright get the tall cut, everything else the wide one.

| In `public/film/` | What it is |
| --- | --- |
| `chris-wide-av1.mp4`, `chris-tall-av1.mp4` | the light files, for devices that play AV1 smoothly |
| `chris-wide.mp4`, `chris-tall.mp4` | the same film for every other device |
| `loop-wide.mp4`, `loop-tall.mp4` | the silent moving poster in the film section |
| `poster-wide.webp`, `poster-tall.webp` | the still that shows before it |
| `captions.vtt` | the subtitles |

How the film is made, and how to change a word in it, is in [`film/README.md`](film/README.md).
Music: "Escape Velocity" by Scott Buckley, CC BY 4.0. The credit under the film has to stay.

## Where things are

```
site.config.js        your details
src/projects.js       the websites and what is written about them
src/render.js         the page's HTML, written at build time
src/sections/         one script per scene
src/styles/           one stylesheet per scene
src/lib/studio.js     the photo lighting
film/                 everything the film is made from (not part of the website)
```

It works without JavaScript, respects "reduce motion", and pauses anything that is off screen.
