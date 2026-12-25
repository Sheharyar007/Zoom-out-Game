# Milestone 0: install check

Goal: see the test app open on your iPhone and on one Galaxy phone. It shows a title, the phone's system version, and a "Tap me" button that counts taps.

## Galaxy phone

1. Send your friend the `.apk` file (Google Drive or email usually works; some chat apps block it).
2. They open it, allow installs from that app when Android asks, and tap **Install**. Google Play Protect may warn that the developer is unknown; that is expected for a test file.
3. If Samsung says the install is blocked, look for **Auto Blocker** in the phone's settings. Turn it off, install, then turn it back on.

Needs Android 7 or later.

## iPhone, from your Mac

**Needs:** iOS 16.4 or later, and a Mac on macOS Tahoe 26.2 or later (check **Apple menu > About This Mac**). If your Mac can't run that, stop here and say so; there are other routes.

### Once only

1. Install **Xcode** from the Mac App Store. It is a very large download. Open it once and accept anything it asks to install, including iOS support.
2. In Xcode, open **Settings > Accounts** and add your Apple account. The free kind is fine; it appears as "Personal Team".
3. Install Homebrew from <https://brew.sh>, then open Terminal and run:

   ```sh
   brew install node@24 cocoapods
   brew link --overwrite node@24
   ```

4. Get the project:

   ```sh
   git clone -b claude/zoom-out-spec https://github.com/Sheharyar007/Zoom-out-Game.git
   cd Zoom-out-Game
   npm install
   ```

5. Connect the iPhone with a cable, unlock it and tap **Trust**.
6. On the iPhone, open **Settings > Privacy & Security > Developer Mode**, turn it on and let it restart. The option may only appear after the phone has been connected to Xcode.

### Set up signing

```sh
npx expo prebuild --platform ios
open ios/*.xcworkspace
```

In Xcode, click the project at the top of the left sidebar, choose the app target, then **Signing & Capabilities**. Tick **Automatically manage signing** and choose your Personal Team. If it says the bundle identifier is taken, tell Claude rather than changing it.

### Install

```sh
npx expo run:ios --device --configuration Release
```

Choose your iPhone from the list. The first build is slow. If the iPhone refuses to open the app, go to **Settings > General > VPN & Device Management** and trust your Apple account.

The app stops opening after 7 days on a free account. Run the install command again to renew it.

## What to report back

- Did it install and open on each phone? Does the button count taps?
- Phone model and system version for each.
- iPhone only: unplug it, turn on airplane mode, close the app fully and reopen it. Does it still open?
- If anything failed, copy the last 20 lines from Terminal or send a screenshot.

## Updating the app on the iPhone

Connect and unlock the iPhone, then:

```sh
cd ~/Zoom-out-Game
git pull
npm ci
npm run iphone
```

## Problems we hit on the iPhone

- **"No script URL provided":** a Debug build was installed. Set the scheme to **Release**, as below, and run again.
- **`ApplicationVerificationFailed`:** install from Xcode instead. Open `ios/*.xcworkspace`, choose the iPhone, set **Product > Scheme > Edit Scheme > Run > Build Configuration** to **Release**, and press Run.
- **Repeated password prompts from codesign:** enter the Mac login password and click **Always Allow**.
- **"Untrusted Developer":** on the iPhone, go to **Settings > General > VPN & Device Management** and trust the account used in Xcode.

## Results

- iPhone 17 Pro Max, iOS 27.2.1: passed on 2026-12-25, including in airplane mode.
- Galaxy: not tested yet.
