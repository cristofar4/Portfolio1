# The film

Seventy-two seconds, made for this portfolio in two cuts: wide (1920 x 1080) and tall for phones (1080 x 1920).
Nothing in it is a template. Every frame is drawn by the code in `eng/`, so any word, colour or moment can be changed and the film made again.
The finished files the website plays are in `../public/film/`.

## The scenes

Story time starts at -8, because the search opening was added in front of the first cut. Film time = story time + 8.

| Story time | Scene | File in `eng/src/shots/` |
| --- | --- | --- |
| -8 to 0 | Do you need a website? The search bar, the name, the portfolio comes out | `search.js` |
| 0 to 14 | A yard of websites that just sit there, until one lamp and a wave of light | `yard.js` |
| 14 to 18 | PetroNova: the Earth in its menu | `earth.js` |
| 18 to 22 | Field: a farm shop that follows the sun | `sun.js` |
| 22 to 26 | Forge: a robot that looks back at you | `robot.js` |
| 26 to 30 | Prestige: a showroom you can hear | `rev.js` |
| 30 to 34 | Eleven more websites, one every .375 s | `run.js` |
| 34 to 42 | Fifteen websites. One person. | `wall.js` |
| 42 to 50 | Pearl, from pencil line to live | `pencil.js` |
| 50 to 54 | Bring your idea. Leave with a website. | `idea.js` |
| 54 to 64 | The name, WhatsApp and email, lights out | `close.js` |

## Change something

| What | Where |
| --- | --- |
| The name typed into the search bar | `search.js`, look for `letters('Chris'` |
| The big name at the end | `close.js`, `letters('CHRIS'` |
| WhatsApp number and email | `close.js`, `title('0903 696 1268'` and the line after it |
| Any other words on screen | the scene's file; every `letters('...')` and `title('...')` is text you can see |
| What the voice says | `vo/*.wav`, one file per line. Replace a file with your own recording and it is used. |
| When she says it | the times next to `VO=` in `snd/mix.py` |
| How loud anything is | the numbers in `snd/mix.py` |

Both cuts read the same files. `V` in the code means "tall".

## Make it again

Needs Linux, Node, Playwright with Chromium (`npm i -g playwright && playwright install chromium`), ffmpeg with SVT-AV1, and Python 3. No graphics card is needed: the frames are drawn by the processor.

```bash
cd film
npm --prefix eng install
python3 -m venv env && env/bin/pip install numpy scipy soundfile pyloudnorm opencv-python-headless pillow
./unpack.sh                       # footage/ becomes numbered pictures
./sheet.sh look "0,150,300,450" 640 360 .5   # quick look at a few frames: look/look.jpg
./full.sh wide                    # all 2160 frames into out/wide. About an hour on four cores; stop and start it whenever you like
./full.sh tall
env/bin/python flick.py wide      # looks for missing or broken frames
env/bin/python grid.py wide 0 2159 60 all.jpg   # all of it on one page: look/all.jpg
./music.sh                        # fetches the track from the composer's site
env/bin/python snd/mix.py wide && env/bin/python snd/mix.py tall
./encode.sh                       # writes the website's files into ../public/film and the full-quality ones into out/
```

Frame numbers in `sheet.sh` are story time x 30.

## Credits

- Music: "Escape Velocity" by Scott Buckley, released under CC BY 4.0, www.scottbuckley.com.au. **Keep this credit wherever the film is shown**, and never register the film with a Content ID service: the composer does not allow it.
- Voice: Kokoro (Apache 2.0), voice "Heart".
- The engine is the sound from the Prestige Motors website. Every other sound is made from scratch in `snd/lib.py`.
- Earth pictures: NASA, as used on the PetroNova website. The websites are filmed from their live pages.
- Type: Inter and Patrick Hand (SIL Open Font License). Icons: Phosphor (MIT), Simple Icons (CC0).
