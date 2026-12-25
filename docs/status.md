# Where the project stands

Updated 2026-12-25. Working branch: `claude/zoom-out-spec`. App version: 0.3.0.

## Done
- Spec and design rules approved. Rules engine, word lists, 5 licensed photos.
- Full frame design built, with all three hints, four choices, reveal and final score.
- The first install-check app ran on the owner's iPhone 17 Pro Max (iOS 27.2.1), including in airplane mode. The owner also ran the photo version (0.2.0) there: "functioning well", but poorly styled, which led to the redesign.

## Waiting for the owner
- Verdict on 0.3.0 on the iPhone: zoom, points countdown, vibration, typing, overall feel. Not yet run on any phone.
- Any Galaxy result. Nothing has been reported from an Android phone yet.
- Whether `npm run iphone` works. It has not been tried.

## Next, once the owner is happy with 0.3.0
Milestone 2: stars, packs, saved progress, settings (sound and vibration switches), photo credits screen. Then milestones 3-5 in `SPEC.md`.

## Open points
- After "four choices", the other hints are unreachable on that photo. Keep, or make them available?
- Small phones (375 x 667) show little photo while typing.
- `docs/image-credits.md`: check no photo is Unsplash+ before publishing. Replace the Tokyo Statue of Liberty replica.
- Word lists need more alternative names, from what testers type.
- Final name.

## Building the Android test file in a cloud session
Needs `dl.google.com` allowed (it is, in the owner's Default environment), JDK 17 and the Android SDK (platform 37.0, build-tools 37.0.0, NDK 27.1.12297006, cmake 3.22.1).
Copy the repo to a scratch folder, run `npm ci` and `npx expo prebuild --platform android --no-install`, then in `android/`:

    ./gradlew -I <repo>/tools/mirror.init.gradle :app:assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a

The init script uses Google's mirror because Maven Central rate-limits cloud sessions.
