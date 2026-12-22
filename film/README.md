# The film

One minute and forty-four seconds, made for this portfolio in two cuts: wide (1920 x 1080) and tall for phones (1080 x 1920).
Nothing in it is a template. Every frame is drawn by the code in `eng/`, so any word, colour or moment can be changed and the film made again.
The finished files the website plays are in `../public/film/`.

## The scenes

Every scene keeps its own clock, the one it was built with. `edit.py` is the edit: it says which scene plays when, and the sound, the checks and the encoder all read it. To move, shorten or drop a scene, change the list at the top of that file.

| In the film | Scene time | Scene | File in `eng/src/shots/` |
| --- | --- | --- | --- |
| 0:00 | -8 to 0 | Do you need a website? The search bar, the name, the portfolio comes out | `search.js` |
| 0:08 | 0 to 14 | A yard of websites that just sit there, until one lamp and a wave of light | `yard.js` |
| 0:22 | 14 to 18 | PetroNova: the Earth in its menu | `earth.js` |
| 0:26 | 18 to 22 | Field: a farm shop that follows the sun | `sun.js` |
| 0:30 | 22 to 26 | Forge: a robot that looks back at you | `robot.js` |
| 0:34 | 26 to 30 | Prestige: a showroom you can hear | `rev.js` |
| 0:38 | 30 to 34 | Eleven more websites, one every .375 s | `run.js` |
| 0:42 | 34 to 42 | Fifteen websites. One person. | `wall.js` |
| 0:50 | 100 to 104 | A laptop opens in the dark and the name lights up | `open.js` |
| 0:54 | 104 to 113.5 | Through this portfolio: scroll them, play them, tap one | `tour.js` |
| 1:03 | 113.5 to 116 | The glass card, the contact box, and the lid shuts | `shut.js` |
| 1:06 | 42 to 50 | Pearl, from pencil line to live | `pencil.js` |
| 1:14 | 120 to 128 | The same website on every screen | `fit.js` |
| 1:22 | 128 to 136 | While you sleep, it works | `night.js` |
| 1:30 | 50 to 54 | Bring your idea. Leave with a website. | `idea.js` |
| 1:34 | 54 to 64 | The name, WhatsApp and email, lights out | `close.js` |

## Change something

| What | Where |
| --- | --- |
| The name typed into the search bar | `search.js`, look for `letters('Chris'` |
| The big name at the end | `close.js`, `letters('CHRIS'` |
| WhatsApp number and email | `close.js`, `title('0903 696 1268'` and the line after it |
| The messages that arrive at night (made-up examples) | the list `MSG` at the top of `night.js` |
| The websites on the four screens | the list `MIX` in `fit.js` |
| Any other words on screen | the scene's file; every `letters('...')` and `title('...')` is text you can see |
| What the voice says | `vo/*.wav`, one file per line. Replace a file with your own recording and it is used. |
| When she says it | the times next to `VO=` in `snd/mix.py` |
| How loud anything is | the numbers in `snd/mix.py` |
| The order of the scenes, or a shorter cut | `edit.py`, then the music under `# ---------- music` in `snd/mix.py` |

Both cuts read the same files. `V` in the code means "tall".

## Make it again

Needs Linux, Node, Playwright with Chromium (`npm i -g playwright && playwright install chromium`), ffmpeg with SVT-AV1, and Python 3. No graphics card is needed: the frames are drawn by the processor.

```bash
cd film
npm --prefix eng install
python3 -m venv env && env/bin/pip install numpy scipy soundfile pyloudnorm opencv-python-headless pillow
./unpack.sh                       # footage/ becomes numbered pictures
./sheet.sh look "0,150,300,450" 640 360 .5   # quick look at a few frames: look/look.jpg
./full.sh wide                    # all 3120 frames into out/wide. About two hours on four cores; stop and start it whenever you like
./full.sh tall
./music.sh                        # fetches the track from the composer's site
env/bin/python snd/mix.py wide && env/bin/python snd/mix.py tall
./encode.sh                       # lines the frames up in film order, writes the website's files into ../public/film and the full-quality ones into out/
env/bin/python flick.py cut/wide  # looks for missing or broken frames
env/bin/python grid.py cut/wide 0 3119 60 all.jpg   # all of it on one page: look/all.jpg
```

Frame numbers in `sheet.sh` are scene time x 30. After a change to one scene, delete its frames in `out/` (scene time x 30 + 240) and run `full.sh` again: it only draws what is missing.
If the length changes, change `FILM` at the top of `../src/render.js` and the times in `../public/film/captions.vtt` too.

## Credits

- Music: "Escape Velocity" by Scott Buckley, released under CC BY 4.0, www.scottbuckley.com.au. **Keep this credit wherever the film is shown**, and never register the film with a Content ID service: the composer does not allow it.
- Voice: Kokoro (Apache 2.0), voice "Heart".
- The engine is the sound from the Prestige Motors website. Every other sound is made from scratch in `snd/lib.py`.
- Earth pictures: NASA, as used on the PetroNova website. The websites are filmed from their live pages.
- Type: Inter and Patrick Hand (SIL Open Font License). Icons: Phosphor (MIT), Simple Icons (CC0).
