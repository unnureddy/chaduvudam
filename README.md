# చదువుదాం (Let's read)

A free game that teaches Telugu speakers to read English, starting from letters.
It works without internet after the first visit. Progress stays on the phone.

## Try it
Open `index.html` in Chrome.
To check any level without unlocking it, add `?open=all` to the end of the address.

The home screen gives two ways to learn: games (▶ ఆడదాం) or reading the full lists directly (📖 నేరుగా చదువుతా).
It also has 10 real things to read, such as a bus board, a bill and an ATM screen (🚌 బోర్డులు, బిల్లులు). Their words and questions are in `data/real.js`.

## Change or add words
Each level is one file in `data/`. One word per line:

    word | how to say it | meaning | picture (optional)

For example: `cat|క్యాట్|పిల్లి|🐈`

A line starting with `#` begins a group, such as `# at | యాట్`. A line starting with `##` begins a group with only a title.
Level 1 (letters) has its own order, written at the top of its file.
Words are taught in the order they appear in the file.

After changing words, run `node test/run.js`. It finds missing parts, repeated words and wrong spellings.

## Put it online for free (GitHub Pages)
1. On github.com, create a new public repository.
2. Choose "uploading an existing file" and drag in everything from this folder.
3. Go to Settings > Pages, choose "Deploy from a branch", then `main` and `/ (root)`, and save.
4. GitHub shows the link after a few minutes. Send that link on WhatsApp.

Anyone with the link can play. In Chrome on Android, the menu's "Add to Home screen" option installs it like an app.
Changes you upload later reach a phone after it opens the game once with internet; they show the next time it is opened.

## Voice
English is spoken by the phone's own voice. If the phone has no English voice, the game shows the sound in Telugu script instead.
