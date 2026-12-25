# Zoom-out Game: specification

**Status: approved** by the owner on 2026-12-25.

"Zoom-out Game" is a working title. Items marked **(proposed)** fill gaps the interview did not cover; the owner should check those first.

## 1. The game

The player sees a photo zoomed in so far that it is hard to recognise, and guesses what it is. Zooming out makes it easier but lowers the points available. Other hints cost points too.

- **Audience:** general, suitable for all ages, not aimed at children.
- **Feel:** calm and curious; no timer.
- **Goal:** public release on the App Store and Google Play, after testing with friends.

## 2. Phases

| Phase | Contents | Server |
|---|---|---|
| **1** | Solo play; 2–6 players taking turns on one phone, with built-in images or their own photos | None |
| **2** | Remote friend challenges: everyone plays the same 5 built-in images whenever they like, then compares scores. Daily challenge | Small |
| **3** | Send your own photo to a friend's phone. Photos deleted after use | Yes, plus moderation |

This spec covers phase 1. Phases 2 and 3 get their own specs.

**Not in phase 1:** accounts, network calls, analytics, ads, payments, music, live races, languages other than English, landscape layout, tablet-specific layouts (proposed). Anime characters are out of all phases unless licensed.

## 3. Rules of a round

A game is 5 images. Each image has 6 zoom levels: level 1 is the closest, level 6 shows the whole image.

### Points

| Event | Points |
|---|---|
| Start of each image | 1,000 |
| Zoom out one level, chosen or forced | −150 |
| Category hint | −50 |
| Move-the-view hint | −75 |
| Four-choices hint | −300 |
| Correct answer, minimum | 50 |
| Give up, or wrong guess at level 6 | 0 |

Maximum 5,000 per game. All values live in one config file, because they will be tuned after playtesting.

### Wrong guesses

- Each player has **one free wrong guess per game**. It is used automatically on their first wrong guess: no zoom, no cost, and they may guess again, even at level 6.
- Every later wrong guess forces a zoom-out at the normal cost.
- A wrong guess at level 6 with no free guess left ends the image with 0 points.
- **A guess always moves the game on (proposed, in the prototype).** A word the game does not know counts as a normal wrong guess, so the player is never stuck needing a hint. This replaces the earlier rule that unknown words were free.
- Slips still cost nothing and don't use the free guess:
  - repeating a guess already tried on that image, even spelled slightly differently;
  - a typo that could mean two names ("mose"): the game asks "Did you mean moose?" or "mouse?";
  - pressing Go on a half-typed word while several suggestions are showing;
  - a single letter or an empty box.

### Hints

Each can be used once per image.

- **Category:** a narrower group than the prompt gives, such as "bird" or "in Europe".
- **Move the view:** shows a different part of the image at the same zoom level. Unavailable at level 6. Later zoom-outs continue from the new spot (proposed).
- **Four choices:** replaces typing with four options, one always correct. A wrong pick is crossed out and follows the wrong-guess rules above. Choices already tried by typing start crossed out.

### Typed answers

- A prompt states the level of detail wanted, such as "Name the animal". Early packs never ask for breeds.
- Suggestions appear after 2 letters (proposed). They come from a large word list for the category, **not only from the game's answers**, so they do not give answers away.
- Ignore capitals, accents, punctuation and a leading "the". Accept listed alternative names and small typos.
- A typo must never match a different real entry in the word list.

### After each image

Show the full image, the answer and the points earned. After 5 images, show the total.

## 4. Solo progress

- Two packs at launch: **Animals** and **Famous landmarks**, 5 games each.
- Each game keeps a best score and 1–3 stars. Thresholds (proposed): 1,500 / 2,750 / 4,000 points.
- The first 2 games in each pack are open. Games 3, 4 and 5 open at 2, 4 and 6 stars earned in that pack (proposed).
- Progress is saved on the phone only. Deleting the app deletes it.

## 5. One-phone games

2–6 named players. A "Pass the phone to ..." screen appears between turns. Results are not saved (proposed).

**Built-in images:** each player gets their own 5 images of similar difficulty, using all the rules in section 3. No image repeats within a session. Images the phone's owner has not seen in solo are preferred (proposed).

**Own photos:**

1. The setter picks one photo from the gallery, pinches and drags to choose the starting spot, and sees a preview of what the others will see.
2. The setter may add a short written clue (proposed cost: −50).
3. The others guess together, out loud. The setter taps **Right** or **Wrong**, and for Right selects who said it.
4. The first correct guesser gets the points left. Each wrong guess zooms out one level; there is no free wrong guess here, because the image is shared (proposed).
5. The next player becomes the setter. The game ends when everyone has set one photo (proposed).

Hints here are zooming out, move the view, and the written clue. The game never copies photos to permanent storage or sends them anywhere. Temporary copies are deleted when the round ends and again at app start.

## 6. Look, sound and controls

- "Full frame" direction, chosen by the owner on 2026-12-25; it replaces the round lens frame. The photo fills the screen above one dark sheet. Portrait only. `DESIGN.md` holds the rules.
- Zooming out uses one large button. Its cost shows as the points falling, not as text on the button. Pinching exists only when setting up an own photo.
- Short sound effects and vibration, each with an off switch.
- Basic accessibility (proposed): screen-reader labels on controls, readable contrast, text that scales, reduced-motion support, and nothing shown by colour alone.

## 7. Images

- 50 at launch: 25 animals and 25 landmarks. Claude shortlists; the owner approves each one.
- Free licences that allow commercial use in an app. Record source URL, author, licence and date checked for every image. Show credits in the app.
- No logos, film stills, celebrities or identifiable people as subjects. Check each modern landmark for photo restrictions.
- Each image needs: answer, alternative names, prompt, category hint, 3 wrong choices, difficulty, starting spot, second spot.
- **Sharpness (proposed):** the level 1 crop should be at least 600 pixels wide in the original. Milestone 1 confirms this by eye on a phone.

## 8. Technology

- **Expo (React Native) with TypeScript**, starting on SDK 58, the stable release when this was written.
- Game rules, scoring and answer matching are plain TypeScript with no screen code, so they can be tested alone.
- Workers choose libraries only after checking current official docs, and record the reason in the commit.
- Phase 2 needs shared games to be reproducible, so a game is defined by a list of image IDs.

### Testing and release facts

- iPhone: install from the owner's Mac through Xcode. A free Apple account's installs [expire after 7 days](https://developer.apple.com/support/compare-memberships/). Confirmed to work with a free account by installing from Xcode; `expo run:ios` failed once with `ApplicationVerificationFailed`.
- Galaxy phones: friends install an APK file directly.
- App Store release needs the [$99/year Apple programme](https://developer.apple.com/support/compare-memberships/).
- Google Play: new personal accounts need [12 testers opted in for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en). There is also a sign-up fee, amount not checked.
- Nothing is bought until the owner decides the game is worth it.

## 9. Milestones

Each ends with something the owner can try. Work stops for the owner's verdict after milestones 0, 1 and 3.

0. **Install check:** an empty app running on the owner's iPhone and one Galaxy phone.
1. **Is it fun?** One game of 5 test images with zooming, typing and scoring. Tune before going further.
2. **Full solo:** all hints, stars, packs, saving, settings.
3. **One-phone games:** both modes.
4. **Content and polish:** 50 approved images, sound, vibration, accessibility.
5. **Friends test:** iPhone and Galaxy, then decide on spending and phase 2.

### Phase 1 is done when

- Every rule in sections 3–5 has an automated test.
- A full solo game and both one-phone modes work in airplane mode on a real iPhone and a real Galaxy phone.
- Zooming looks smooth and sharp on both.
- Closing the app mid-game never loses saved progress.
- All 50 images are approved with licence records.

## 10. Open items

- Galaxy result for milestone 0. The iPhone part passed on 2026-12-25: iPhone 17 Pro Max, iOS 27.2.1, Release build with a free Apple account, opens in airplane mode.
- Final name.
- Prices and contents of later paid packs. The model is agreed: free to download, one-off paid packs, no ads.
- Whether spoken answers in own-photo games feel good in practice.
