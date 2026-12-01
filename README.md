# StudyArena

A portrait tower-battle for Accuplacer Arithmetic and Reading. Drag cards, answer a question in Battle, and fight across a river with bridges, towers, and a Focus bar. Practice skips the questions.

Names, pictures, and sounds are original. Card roles and timings follow public tournament-standard combat numbers (level 11): hit points, damage, hit speed, range, move speed, and spell radii.

## Run it

No build step. Any static host works.

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 41731
```

Then visit `http://127.0.0.1:41731`.

A service worker and install prompt only register on `http` or `https`. Opening the file directly still plays the match; Add to Home Screen needs a hosted URL.

Fonts are [Lilita One](fonts/OFL-lilita.txt) and [Source Sans 3](fonts/OFL-source-sans.txt), both under the SIL Open Font License. If a font fails to load, the UI falls back to Impact and Segoe UI.

## Host it

**GitHub Pages.** Push this folder to `dpo3po/StudyArena` and set Pages to deploy from the `main` branch, folder `/` (root). A `.nojekyll` file is included so Pages serves the files as-is. The live URL is `https://dpo3po.github.io/StudyArena/`.

Asset URLs, the manifest, and the service worker are resolved from the page’s own directory, so the same files work at the site root locally and under the `/StudyArena/` subpath. The service worker scope is that directory.

**Netlify.** Drag the folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or connect the repo with the publish directory set to the project root. No build command.

**Vercel.** Import the repo as a static project. Framework preset: Other. Output: the repository root. No build command.

The manifest asks for portrait, standalone (fullscreen where the browser allows it), and the name StudyArena.

## Add to Home Screen on Android

1. Host the site over HTTPS (Pages, Netlify, or Vercel all do this).
2. Open it in Chrome or Samsung Internet.
3. Chrome: menu → **Install app** or **Add to Home screen**. Samsung Internet: menu → **Add page to** → **Home screen**.
4. Open StudyArena from the icon. It launches without the browser bar, in portrait.

The first visit caches the page, scripts, styles, fonts, and icons, so later launches work offline. The scratchpad accepts finger, mouse, and S Pen (pointer events, including pressure).

## How a match works

- Eight-card deck, four in hand, one shown as next. Playing a card cycles it to the back.
- Focus starts at 5 and refills over 2.8 seconds, up to 10. The last minute of the 3:00 is double Focus. A tie goes to a 2:00 sudden-death overtime (double, then triple in the final minute).
- Battle pauses the clock when you drop a card and asks a question from that card’s study topic (Reading, Percents, Decimals, Fractions, Ratios, Arithmetic, Big Multiply, Big Division, Measurement, or Number Sense). A correct answer deploys. A wrong answer turns red, marks the right choice, spends no Focus, and offers a new question for the same card. Hint gives up to two nudges. Ask Groky opens an offline walkthrough and can share the question plus the scratchpad.
- The deck maker shows the topic under each card, filters and sorts by topic, totals the topics in the eight-card deck, and offers preset study decks. Ten named slots stay on this device. Battle uses the slot that is open.
- Practice deploys immediately. Easy, Medium, and Hard change how quickly and how well the rival plays.
- Sound is synthesized in the browser. The menu has a volume slider and a mute button.
- Your units are drawn from a 3/4 back view and face up the field. The rival faces down toward you. Either side turns toward its target. Towers are simple blocks with a top, a front, and a side, sized to a 4 by 4 king and a 3 by 3 princess.
