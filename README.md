# Phantom Frequency

[Play Phantom Frequency](https://arcade.smosky.chatgpt.site/) · [Mosky Arcade](https://mosky.app/)

Four tapes, six ghosts, one haunted radio station. Photograph the ghosts, decode the tapes and tune in to the right FM station before midnight.

![A red-capped explorer photographs a ghost above a moonlit radio station](dist/phantom-frequency-og.png)

## Play

Start Game opens the first unsolved story. Play nine cases in any order, from The Last Train to The First Signal. Each has four unique tapes and its own ending. Completed stories are saved on this browser. Choose **How to Play → Case files** to replay a story or jump straight to Free play with the original randomized tapes.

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

## Touch controls

- Tap the scene to walk or hold either side to keep moving. Tap the mini-map for longer walks.
- Tap a tape to read it. Tap the lift doors or the blue arrow in the middle of the map to change floors. The Lift button also takes you there when the lift is visible or both tapes on the floor are solved and you are away from a tape. Tap a ghost to follow it and take a photo in range.
- Swipe up to jump. The bottom bar also offers Jump, Read, Photo and the casebook.
- Use Add to Home Screen in a supported mobile browser to launch the game in its own window.

To leave a case, select the house icon or choose **Quit to Home Screen** from the pause menu. Quitting clears your clues and photos. The browser saves your best score for each mode.

## Scoring

Each solved tape earns 250 points and each unique photo earns 150. A win adds 10 points per remaining second, rounded up. Finish without wrong answers, missed photos or static hits for a 300-point bonus.

In Standard, wrong tape answers cost 5 seconds and static hits cost 4. If your first radio guess misses, you keep your evidence and get a hint before your last try. Night Shift gives you one guess and charges 10 seconds per wrong answer and 8 per hit. The clock stops while you read, review evidence or pause.

## Run locally

Open [dist/index.html](dist/index.html) in a browser or serve the folder from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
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
