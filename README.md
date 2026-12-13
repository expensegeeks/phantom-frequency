# Phantom Frequency

[Play Phantom Frequency](https://arcade.smosky.chatgpt.site/)

Four tapes, six ghosts, one haunted radio station. Photograph the ghosts, decode the tapes and tune in to the right FM station before midnight.

![A red-capped explorer photographs a ghost above a moonlit radio station](dist/phantom-frequency-og.png)

## Play

**Standard** gives you four minutes to solve the four tapes, photograph the matching ghost and identify its station. **Night Shift** gives you 75 seconds to decode indirect clues, photograph all six ghosts and solve the dial puzzle. Choose Night Shift from How to Play or after a Standard case.

| Action | Keyboard |
| --- | --- |
| Select a menu item | W / S or ↑ / ↓, then Enter |
| Move in the direction you face | Hold W |
| Move left or right | A / D or ← / → |
| Jump | Space or ↑ |
| Take a photo | F |
| Inspect a tape or use the lift | Enter, E or ↓ |
| Choose an answer | 1, 2 or 3 |
| Open the casebook | C or B |
| Pause | Esc or P |
| Toggle sound | M |
| Toggle fullscreen on the home screen | F |

Touch controls are available on screen. To leave a case, select the house icon or choose **Quit to Home Screen** from the pause menu. Quitting clears your clues and photos. The browser saves your best score for each mode.

## Scoring

Each solved tape earns 250 points and each unique photo earns 150. A win adds 10 points per remaining second, rounded up. Finish without wrong answers, missed photos or static hits for a 300-point bonus.

Wrong answers cost 10 seconds and static hits cost 8. The clock stops while you read, review evidence or pause.

## Run locally

Open [dist/index.html](dist/index.html) in a browser or serve the folder from the repository root.

```sh
python3 -m http.server 8000 --directory dist
```

Visit [localhost:8000](http://localhost:8000/). The game runs without a build step or package install.

## Test and maintain

Run the gameplay tests with Node.js.

```sh
node --test tests.cjs
```

The suite covers both modes, clue generation, camera targeting, movement, lifts, scoring, resets and timeouts.

- [dist/](dist/) contains the game source and all assets. Deploy its contents as the site root.
- [logic.js](dist/logic.js) defines the game rules. [game.js](dist/game.js) handles input, audio and menus.
- [art.js](dist/art.js), [explorer.js](dist/explorer.js) and [valley.js](dist/valley.js) draw the sprites, logo and scenery.
- [font.py](font.py) rebuilds the bundled pixel font. To change it, install fontTools and run `python3 font.py` from the repository root.

If you host a copy elsewhere, update the absolute sharing URLs in [index.html](dist/index.html).
