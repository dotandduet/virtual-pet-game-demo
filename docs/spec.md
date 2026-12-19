# Spec: virtual pet game (version 1)

Built from `docs/vision.md`. Every number below is a starting value we can tune after playtesting.
Revised after the first fresh-eyes review (`docs/reviews/spec-review-1.md`).
Updated for the free web-game plan (`docs/plan.md`, version 2): saving, offline, privacy and Android lines changed. No screens changed.
Updated for the picture puppies (build step 2): puppy maker down to 5 steps, Welcome and Home use the pictures.

## Screens

### 1. Welcome (first launch only)
- Shows the game's name, a puppy picture (the Ruby and white Cavalier) and one button: **Make your puppy**.
- Only appears until a puppy exists. After that the app always opens on Home.

### 2. Puppy maker
Changed to match the new picture mockup the owner okayed ("Make your puppy: mockup with real pictures"): the puppy is now a picture, not a drawing.

- One choice per step, with a big live preview of the puppy at the top (on a rug) that updates as you tap. A bar and "Step 1 of 5" show where you are.
- Steps, in order:
  1. **Breed:** Cavalier ("Silky floppy ears"), Labrador ("Soft round ears"), Husky ("Pointy ears, blue eyes"). The breed picks the picture, so it also sets the ears and eyes. There is no ear-shape or eye-colour step any more.
  2. **Coat colour:** three for each breed, each its own picture:
     - Cavalier: Ruby and white, Tricolour, Black and tan
     - Labrador: Golden, Chocolate, Black
     - Husky: Grey, Black and white, Red
     Changing the breed goes back to that breed's first coat.
  3. **Size:** Small, Medium, Big. The same picture shown at 80%, 90% or 100%.
  4. **Collar:** **No collar** or one of 8 colours (red, orange, yellow, green, teal, blue, purple, pink), drawn on top of the picture, fitted to each of the 9 pictures (a curved band that follows the neck, tucked under the Cavalier ears, with a round gold tag), as in the collar mockup the owner okayed. Starts on red.
  5. **Name:** 1 to 12 characters. Letters, numbers, spaces, hyphens and apostrophes are fine (for example "Mr Biscuit" or "O'Malley"); no emoji. Extra spaces at the start or end are removed. A short message says what's wrong, and the button stays off until the name is fine.
- **Back** and **Next** on every step (Back on step 1 goes to Welcome); **Surprise me** on every step picks breed, coat, size, a collar colour and a name from a list of puppy names, then jumps to the Name step so you can still change it.
- If you close the app halfway, your choices so far are kept and you carry on from the same step.
- Last step's button says **Meet [name]!**, which saves the puppy and opens Home.
- Personality is not in the okayed maker. Its rules (below) are on hold until the owner decides whether to add it back as a step or drop it.

### 3. Home (your puppy)
- Your puppy in the middle, standing on a cream rug. It says "Hi! I'm [name]!" in a speech bubble when Home opens.
- Top: name, **Fullness** bar, **Happiness** bar, coin count. Each bar has an icon (bowl, heart), its label and its number, so it never relies on colour alone.
- Bottom: three big buttons: **Feed**, **Play**, **Shop**. A gear button opens Settings.
- **Pat**: tap the puppy itself. A heart pops up, a speech bubble says something happy ("*wag wag*", "Hehe!"), the puppy does a small hop, and Happiness goes up 5.
- **Feed** opens a tray of food: basic kibble (free, unlimited) plus any treats you've bought. With no treats, the tray says "Buy treats in the Shop".
- **Play** opens a tray of toys: a ball (free, owned from the start) plus any toys you've bought. With only the ball, the tray says "Buy more toys in the Shop".
- A short reaction plays after every action (eats, catches the ball, rolls over).
- When a level is **low (below 50)**, the puppy looks a little droopy, the bar turns orange and shows a small warning icon.
- When you reach the daily coin limit, a friendly message shows once: "Come back tomorrow for more coins!" Actions still work, they just don't earn coins.

### 4. Shop
- Two tabs: **Treats** (used up when given) and **Toys** (kept for ever).
- Each item shows a picture, price and what it does. Tap **Buy**.
- Treats show how many you already have ("You have 2"). Toys you own show **Owned** instead of a Buy button.
- If you can't afford it, the button is greyed out and shows how many more coins you need.
- Starting stock:

| Item | Type | Price | Effect |
|---|---|---|---|
| Biscuit | Treat | 5 | +15 fullness, +5 happiness |
| Bone | Treat | 10 | +10 fullness, +15 happiness |
| Pupcake | Treat | 20 | +25 fullness, +25 happiness |
| Squeaky duck | Toy | 15 | Play gives +20 happiness |
| Rope tug | Toy | 25 | Play gives +25 happiness |
| Frisbee | Toy | 40 | Play gives +30 happiness |

### 5. Settings
- Sound on/off, music on/off.
- **Rename puppy** (same name rules as the puppy maker).
- **Start over**, in two steps: first "Start over?", then "This deletes [name], your coins and your bag for good" with a red **Delete [name]** button and a **Keep [name]** button. Then shows Welcome.

Built in step 2: the puppy, the bars, coins, the gear and pat. Feed, Play, Shop and Settings show a short note that they come in a later build.

## How the game works

- **Levels:** Fullness and Happiness each run 0 to 100 (100 = full and very happy). A new puppy starts at 80 and 80. (The vision calls Fullness "hunger"; it's renamed so that 100 clearly means good.)
- **Dropping over time:** Fullness drops 5 an hour and Happiness 4 an hour. Both are worked out from the saved "last updated" time, so they drop at the same slow rate whether the app is open or closed. Neither drops below 30 ("a bit hungry, a bit sad").
- **Clock changes:** if the phone's clock has gone backwards since the last update, that time counts as zero.
- **Actions:**
  - Kibble: +20 fullness.
  - Pat: +5 happiness.
  - Play with the ball: +15 happiness.
  - Treats and toys: as in the shop table.
  - Levels stop at 100. Kibble is greyed out ("Not hungry right now") when Fullness is 100; treats are greyed out when both levels are 100. Play always works for fun, but gives nothing at 100.
- **Earning coins:** feed or play earns 3 coins, pat earns 1, but only if a level it raises was **below 90** before the action. So a puppy that's already nearly full and happy earns nothing, and tapping over and over doesn't farm coins.
- **Daily limit:** most you can earn in a day is 60, Cheeky bonus coins included. The count is saved with its date and resets when the phone's date moves on (local midnight). It never resets when the clock goes backwards. Moving the clock forward only uses up tomorrow's coins early.
- **Starting coins:** 20, so you can buy something on day one.
- **Personality (on hold, see the puppy maker):**
  - Playful: every play, with any toy, gives 50% more happiness, rounded down (ball 22, duck 30, rope 37, frisbee 45).
  - Sleepy: sometimes naps on Home. Tap the puppy to wake it (that tap earns nothing). Feed or Play wakes it with a stretch, then the action happens. Happiness drops a little slower over time (3 an hour).
  - Cheeky: sometimes does a trick when patted, earning 1 bonus coin (counts toward the daily 60).

## Data the app keeps

All saved on the phone only, in the browser's storage for the game's web address. No account, no sign-in, no personal details.

- **Puppy:** breed, coat colour, size, collar colour (or no collar), name, date made.
- **Puppy maker in progress:** choices so far and current step (only until the puppy is made).
- **Levels:** Fullness, Happiness, and the time they were last updated.
- **Wallet:** coins, coins earned today, and the date that count is for.
- **Bag:** how many of each treat you have, and which toys you own.
- **Settings:** sound and music on or off.

**Saving:** after every action, and when the game goes to the background. Each save is written in full in one go, so a crash mid-save can't lose your puppy; if a save fails, the old one stays. If saved data is ever unreadable, the game keeps a copy of it aside instead of deleting it, then starts fresh.

**Where it's saved:** in Safari's storage on this phone (or the browser's, on Android). It is **not** in iCloud backup. Clearing Safari's history and website data deletes the puppy. Safari can also clear a website's saved data if it isn't opened for about a week; adding the game to the Home Screen avoids that, and the game asks the browser to keep its data.

**Offline:** after the first visit the game keeps a copy of itself on the phone, so it opens and plays with no signal.

**Privacy:** no analytics, no ads, no tracking, no third-party code. The game only loads its own files from its own web address; it sends nothing anywhere. Cloudflare's optional web analytics stays off. Anyone with the link can open the game, but it shows nothing about the owner.

## Accessibility

- Every button and tap area is at least 44 x 44 points (Apple's minimum), the gear included, in the browser too.
- Bars show icon, label and number, not just colour.
- VoiceOver reads every button and the puppy, for example "Biscuit, Ruby and white Cavalier. Double tap to pat." Collar swatches read their colour, and each bar reads its name and number.
- Text follows the phone's text size setting (the owner uses large text), and layouts wrap instead of cutting words off.
- Follows the phone's **Reduce Motion** setting: shorter, calmer animations and no screen shake.

## Left out of version 1

- Puppy growing up
- Seeing or visiting friends' puppies, accounts, online anything
- More than one puppy
- Notifications ("your puppy misses you")
- More breeds (the other 3 come after version 1)
- Changing your puppy's look after it's made (you can rename it)
- Buying anything with real money, and ads
- Mini-games beyond the simple play reaction
- A backup, or moving your puppy to a new phone or browser

## Note for the build

The puppy pictures are the owner's Gemini pictures (clay style), 9 in all: 3 breeds x 3 coats, white background removed, kept in `app/img/` and in the offline copy. Size scales the picture. The collar is drawn by the game on top of the picture, with its own fit for each picture (kept next to that picture in `app/pets.js`), and only shows where the puppy is. More coats or breeds mean new pictures from Gemini.
