# Pocket Paws

A card game for one iPad, for two people or for a child playing alone against computer cats. For two, sit across from each other in landscape. The whole table turns blue on your turn and pink on the child’s, so the colour shows who should tap. Tap your fan to see your hand, tap a card to lift it, then tap **Play**. Matching cards lift together. You can also drag a card onto the table. Tap **Draw** to finish. Hold the new card to look longer or tap it to hide it.

The other player needs to look away during private peeks. The colour, small picture and number in a card’s corner show what it does, and the yellow movie button shows a silent explanation. For spoken hints, connect headphones and test the greeting under **Headphones** in Settings or Pause. Tap the green check only if the greeting stays in the headphones. Speech uses a local English voice when available.

To play alone, pick **1 cat**, **2 cats** or **3 cats** on the first screen, then **Easy**, **Medium** or **Hard**. The child plays from the bottom of the screen with no time limits. The table is pink when it’s their turn to tap and blue while a cat is thinking. The level changes how well the cats plan, remember and use Nope. They never look at hidden cards.

There’s also a gold **Challenge** button on each of the child’s turns. They can answer a reading or number question to win a strong card, with a speaker to read the question and a free hint. They get one answer, and a wrong one goes straight to drawing. Within each game, questions get harder with every right answer and easier after a miss, across 22 number topics and 12 word topics, and each new idea starts with a worked example. It’s never required, timed or scored. Turn either kind off in Settings or Pause.

See the [family table guide](Pocket-Paws-guide.pdf) for deck counts and rules.

## Run locally

The playable version is in `public/`. From the project directory, run

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory public
```

Open [the game](http://127.0.0.1:3000/) on the same computer. For offline iPad play, serve `public/` over HTTPS, open it in Safari, and add it to the Home Screen. Launch it once online and wait for **Ready offline** before disconnecting.

The round in progress is saved after each play, so **Continue** brings it back if Safari reloads the page.

## Make changes

- Edit `cards.txt` and `play.js` for card data and rules.
- Edit `bots.js` for how the cats think. The three numbers in each `chance(…)` are Easy, Medium and Hard.
- Edit `track.js` for the answer history and the Progress page. The artifact declares `db` with an owner-only rule on `games`.
- Edit `pictures.js` for the help drawings, which must never show the answer.
- Edit `ideas.js` for the open-ended Imagine challenges and the Cat nap breathing screen.
- Edit `tutor.js` for the optional Claude tutor. It only appears when the page is a Claude artifact that declares the `sample` and `tts` capabilities, is off until switched on in Settings, and is pinned to Haiku with a daily limit.
- Edit `lessons.js` for the topics, examples and questions, easiest first. Edit `learn.js` for how challenges run, climb and pay out.
- Edit `game.html`, `style.css` and `ui.js` for the screens and touch controls. Sizes use `--u`, one hundredth of the short side of a landscape iPad. Card colours are the `suits` list in `game.html`.
- Edit `table.js` for the moving background and card motion. It respects Reduce Motion.
- Edit `help.js` for the one-line card tips, picture demos, settings and speech. Sound effects live in `effects/` and play through `sound.js`.
- Run `python3 build.py` to regenerate `public/index.html` and `public/counts.csv` using the Python standard library. Bundle those outputs with source changes. Increment the cache version in `public/worker.js` when releasing changed assets.
- The cats were drawn with an AI image model as four sheets in `art/`. After changing them, install Pillow, NumPy and SciPy and run `python3 cutout.py`. Earlier art is in `art/old/`.
- To change the sounds, edit `sounds.py` and run it with NumPy and ffmpeg installed. Card recordings are by Kenney (CC0).
- The fonts in `fonts/` are Pixelify Sans and Andika, a typeface made for beginning readers. Both are under the SIL Open Font License.
- To regenerate the PDF, install ReportLab and run `python3 printguide.py`.

## Test

With the local server running, install the Python Playwright package and make Chromium available at `/usr/bin/chromium`, or set `CHROMIUM` to its path. In a second terminal, run

```sh
python3 test.py
python3 test_help.py
python3 test_solo.py
python3 test_learn.py
```

The tests cover offline loading, both seats, game rules, touch controls, sound effects, private help, playing alone, and reading and number practice. The speech tests use a simulated local voice. Check the actual headphone output on the iPad.
