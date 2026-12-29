# Pocket Paws

A two-player card game for one iPad. Sit across from each other in landscape and follow the glowing edge. Tap your fan to see your hand, then drag a card to the table or tap the card and the glowing pile. Tap the deck to draw. Hold the new card to look longer or tap it to hide it.

The other player needs to look away during private peeks. The yellow movie button shows a silent explanation. For spoken hints, connect headphones and test the greeting in **Eli’s audio**. Tap the green check only if the greeting stays in the headphones. Speech uses a local English voice when available.

See the [family table guide](Pocket-Paws-guide.pdf) for deck counts and rules.

## Run locally

The playable version is in `public/`. From the project directory, run

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory public
```

Open [the game](http://127.0.0.1:3000/) on the same computer. For offline iPad play, serve `public/` over HTTPS, open it in Safari, and add it to the Home Screen. Launch it once online and wait for **Ready offline** before disconnecting.

## Make changes

- Edit `cards.txt` and `play.js` for card data and rules.
- Edit `game.html`, `style.css` and `ui.js` for the table and touch controls.
- Edit `help.js` for picture demos and speech. Sound effects live in `effects/` and play through `sound.js`.
- Run `python3 build.py` to regenerate `public/index.html` and `public/counts.csv` using the Python standard library. Bundle those outputs with source changes. Increment the cache version in `public/worker.js` when releasing changed assets.
- To regenerate the PDF, install ReportLab and run `python3 printguide.py`.

## Test

With the local server running, install the Python Playwright package and make Chromium available at `/usr/bin/chromium`. In a second terminal, run

```sh
python3 test.py
python3 test_help.py
```

The tests cover offline loading, both seats, game rules, touch controls, sound effects and private help. The speech tests use a simulated local voice. Check the actual headphone output on the iPad.
