# Design rules: "Full frame"

**Status: draft.** Direction chosen by the owner on 2026-12-25. Becomes final when the owner approves the prototype.

Prototype (owner's private link): https://claude.ai/artifact/BkunCwJoyNXeiEY15hhm6r. Match it. If it and this file disagree, ask the lead.

## Principles
1. **The photo is the interface.** It fills the screen edge to edge. Everything else sits in one dark sheet at the bottom.
2. **Show consequences, don't print rules.** A button says what it does ("Zoom out"). The score visibly falling shows what it cost. Never put a minus number in a button.
3. **One main action per screen**, in white. Everything else is quieter.
4. **Colour comes from the photos.** The interface is black, white and grey.
5. **Talk like a friend beside you.** Short, warm, never scolding.

## Tokens
| Use | Value |
|---|---|
| Background | `#0C0F0E` |
| Sheet / raised sheet | `#101413` / `#1A1F1D` |
| Quiet control | `#2A302E` |
| Text / quiet text | `#FFFFFF` / `#C4CCC9` |
| Spent bar | `#3B4340` |
| Main button | white, text `#0C0F0E` |

- **Type:** Figtree, bundled with the app. Reveal name 60 (44 if long), final score 88, points 36, question 30, buttons 19, body 17-18, smallest 15. Weights 600-800. Digits all the same width, so counting does not jitter.
- **Space:** 24 at the sides, 16 between groups, 10 between related controls.
- **Shape:** sheets 32 at the top corners, main buttons fully rounded, list buttons 18-20.
- **Touch:** nothing smaller than 44 x 44 points; main buttons 60 high.

## Zooming
- The photo area is a tall rectangle. The zoom level sets how much of the photo's **height** is visible; the sides are cropped. At level 6 the whole square photo fits the width.
- This shows less than the old round lens at the same setting, so starting views are re-tuned (0.20 in the prototype).

## Motion
- Zoom: about 650 ms, fast start and soft landing, no bounce. Rapid taps carry on from the current position.
- Points count down over 500 ms, together with the zoom.
- Buttons shrink to 97% while pressed.
- With reduced motion on, everything changes instantly.

## Vibration and sound
| Moment | Vibration |
|---|---|
| Zoom out | light tap |
| Wrong guess | soft double tap |
| Correct | success pattern |
| Everything else | none |

Both can be switched off. Sounds are chosen in milestone 4.

## Words
| Moment | Say | Not |
|---|---|---|
| Score label | Points up for grabs | Worth |
| Free wrong guess | Not a tiger. That one's on us. | Free wrong guess used |
| Wrong guess | Not an okapi. Take a wider look. | Wrong: zoomed out |
| Repeat | You already tried a tiger. | Already tried Tiger |
| Unknown word | Not "pangolin". Take a wider look. | We don't know that one |
| Unclear typo | Did you mean moose? | Not in our list |
| Give up | Show me the answer | Give up |

## Guessing
- Under the text box there is always something to tap: suggestions, or a row that says Guess "their word". A guess is never sent by accident and never refused.
- Zoom out stays available while there is text in the box.

## Review checklist
Every screen passes all of these before it is merged:
- [ ] Someone new could say what to do within three seconds.
- [ ] One main action. No rule or minus number on a button.
- [ ] Every value comes from the tokens above.
- [ ] Text contrast at least 4.5:1, checked over the lightest and darkest photos.
- [ ] Works at 375 x 667 and 440 x 956, with the keyboard open, and with large text.
- [ ] Every control has a pressed state and a screen-reader label. Nothing by colour alone.
- [ ] Reduced motion respected.
- [ ] Compared side by side with the prototype.
