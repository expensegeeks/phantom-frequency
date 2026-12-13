# Phantom Frequency

A browser detective game set in a haunted radio station. The story, characters, art, reading puzzles and code were created for this project. No third-party game data is required.

Open dist/index.html or serve dist as a static site. The game has no runtime dependencies. Run the regression suite with `node --test tests.cjs`. The pixel typeface is already built. To regenerate it, run `python font.py` with fontTools installed.

On the home screen, use W and S or the Up and Down arrows to select a menu item. Press Enter to choose it. The animated valley is rendered in valley.js and adapts to the viewport.

Hold W to walk in the direction you face. Use A/D or Left/Right to steer. Press Space or Up to jump, F to photograph, Enter to inspect tapes or take the lift, and C to review evidence. Press Escape to pause. To leave, use the house beside Pause or choose Quit to Home Screen in the pause menu. Confirm to discard the case, or choose Keep Playing to resume with your progress intact. After a case ends, Quit to Home Screen returns directly. Use 1 through 3 to answer questions. All actions also have on-screen controls.

Tap or click the explorer on the home screen to see the camera pose with motion enabled. Each successful photograph captures the ghost against the room background and appears in your casebook for that run. The best score is stored locally on the player's browser. A new case resets all clues and photos.

## Modes and scoring

Standard gives you four minutes. Solve four tapes, photograph the matching ghost and identify its FM station. For a harder replay, choose Night Shift from How to Play or the standard results screen. You have 75 seconds of active play. Decode four indirect clues, photograph all six faster ghosts and solve the dial puzzle. Each mode tracks its own best winning score.

Each solved tape earns 250 points and each unique photo earns 150. A win adds 10 points per remaining second, rounded up. Win with no wrong answers, missed photos or static hits to earn a 300-point clean case bonus. Wrong answers deduct 10 seconds and static hits cost 8. Reading, reviewing evidence and pausing stop the clock.

## Gameplay checks

The regression tests cover seeded clue generation in both modes, camera targeting and recharge, keyboard-independent movement physics, lift transitions, hits, jumps, resets, scoring and timeouts. The game can be tested without a server by opening dist/index.html in a modern browser.
