# Spec: virtual pet game (version 1)

Built from `docs/vision.md`. Every number below is a starting value we can tune after playtesting.

## Screens

### 1. Welcome (first launch only)
- Shows the game's name, a cartoon puppy and one button: **Make your puppy**.
- Only appears until a puppy exists. After that the app always opens on Home.

### 2. Puppy maker
- One choice per step, with a big live preview of the puppy at the top that updates as you tap.
- Steps, in order:
  1. Breed: Cavalier, Labrador, Beagle, Poodle, Dachshund, Husky
  2. Coat colour: 6 colours
  3. Eye colour: brown, blue, green, amber
  4. Ear shape: floppy, pointy, round
  5. Size: small, medium, big
  6. Collar colour: 8 colours
  7. Personality: playful, sleepy, cheeky (each with one line saying what it does)
  8. Name: type a name, 1 to 12 letters
- **Back** and **Next** on every step; **Surprise me** fills every step at random.
- Last step shows the finished puppy with **Meet [name]!**, which saves it and opens Home.

### 3. Home (your puppy)
- Your puppy in the middle, doing an idle animation that fits its personality.
- Top: name, **hunger** bar, **happiness** bar, coin count.
- Bottom: three big buttons: **Feed**, **Play**, **Shop**. A small gear opens Settings.
- **Pat**: tap or stroke the puppy itself. It wags and a heart pops up.
- **Feed** opens a tray of food: basic kibble (free, unlimited) plus any treats you've bought.
- **Play** opens a tray of toys: a ball (free, owned from the start) plus any toys you've bought.
- A short reaction plays after every action (eats, catches the ball, rolls over).
- If hunger or happiness is low, the puppy looks a little droopy and the bar turns orange.

### 4. Shop
- Two tabs: **Treats** (used up when given) and **Toys** (kept for ever).
- Each item shows a picture, price and what it does. Tap **Buy**.
- If you can't afford it, the button is greyed out and shows how many more coins you need.
- Starting stock:

| Item | Type | Price | Effect |
|---|---|---|---|
| Biscuit | Treat | 5 | +15 hunger, +5 happiness |
| Bone | Treat | 10 | +10 hunger, +15 happiness |
| Pupcake | Treat | 20 | +25 hunger, +25 happiness |
| Squeaky duck | Toy | 15 | Play gives +20 happiness |
| Rope tug | Toy | 25 | Play gives +25 happiness |
| Frisbee | Toy | 40 | Play gives +30 happiness |

### 5. Settings
- Sound on/off, music on/off.
- **Rename puppy**.
- **Start over**: deletes your puppy and coins after a "Are you sure?" check, then shows Welcome.

## How the game works

- **Levels:** hunger and happiness each run 0 to 100 (100 = full and very happy). A new puppy starts at 80 and 80.
- **Dropping while away:** hunger drops 5 an hour and happiness 4 an hour, worked out from the time since you last opened the app. Neither drops below 30 ("a bit hungry, a bit sad").
- **Actions:**
  - Kibble: +20 hunger.
  - Pat: +5 happiness.
  - Play with the ball: +15 happiness.
  - Treats and toys: as in the shop table.
- **Earning coins:** each feed, pat or play that raises a level earns coins (feed or play 3, pat 1). Nothing is earned once a level is at 100, so tapping over and over doesn't farm coins. Most you can earn in a day: 60.
- **Starting coins:** 20, so you can buy something on day one.
- **Personality:**
  - Playful: play gives 50% more happiness.
  - Sleepy: sometimes naps on Home (tap to wake it); happiness drops a little slower while away (3 an hour).
  - Cheeky: sometimes does a trick when patted, earning 1 bonus coin.

## Data the app keeps

All saved on the phone only. No account, no sign-in, no internet, no personal details.

- **Puppy:** breed, coat colour, eye colour, ear shape, size, collar colour, personality, name, date made.
- **Levels:** hunger, happiness, and the time they were last updated.
- **Wallet:** coins, and coins earned today (for the daily limit).
- **Bag:** how many of each treat you have, and which toys you own.
- **Settings:** sound and music on or off.

Note: deleting the app deletes the puppy. Version 1 has no separate backup.

## Left out of version 1

- Puppy growing up
- Seeing or visiting friends' puppies, accounts, online anything
- Android
- More than one puppy
- Notifications ("your puppy misses you")
- Changing your puppy's look after it's made (you can rename it)
- Buying anything with real money, and ads
- Mini-games beyond the simple play reaction
- Backup or moving your puppy to a new phone

## Note for the build

8 choices make thousands of possible puppies, so the puppy will be drawn in layers (body, coat colour, eyes, ears, collar) rather than as one picture per puppy. That keeps the art small enough to make.
