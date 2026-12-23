# Bible Order Challenge

A responsive, browser-based Bible sorting game built with plain HTML, CSS, and JavaScript.

## Run locally
1. Download and unzip the project.
2. Open `index.html` in a modern browser.
3. Choose a challenge and drag the cards into order.

No build tools or server are required.

## Game rules
- Three submissions per round.
- One strike per incorrect submission, not per misplaced answer.
- Correctly placed answers lock after each submission.
- Incorrect answers remain movable.
- The third unsuccessful submission reveals the full answer key.
- The numbered position labels are separate from the draggable answer cards.

## Files
- `index.html` — page structure
- `style.css` — responsive visual design
- `lists.js` — challenge data and answer keys
- `script.js` — shuffle, drag/reorder, checking, strikes, and results

## Add a challenge
Add another object to the `BIBLE_CHALLENGES` array in `lists.js`. Keep the `items` array in the exact correct order. The game engine uses that array as the answer key.

## Notes
- The Ten Commandments challenge uses a commonly used Protestant numbering.
- The Bible book lists use the 66-book Protestant canon.
- The Twelve Sons of Jacob are listed in the order they are addressed in Genesis 49.
- The Twelve Apostles follow the order in Matthew 10:2–4.
- Scripture references are supplied for study; challenge wording is concise paraphrase, not a full Bible translation.
