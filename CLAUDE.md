# Rules for every agent

A photo-guessing mobile game for iOS and Android. `SPEC.md` is the source of truth; read the sections your task touches.

## Before coding
- Write no game code until `SPEC.md` says **Status: approved**. Only the owner approves it.
- If the spec is unclear or seems wrong, stop and report it. Don't fill the gap silently.
- Read `docs/status.md` for where the project stands, and update it when that changes.
- Ignore the git history from before `SPEC.md`; it belongs to an old project.

## Roles
- The lead session plans, solves hard problems and reviews all work before merging it.
- Run one worker at a time, or two only when their parts don't touch the same files.
- Worker models:
  - Opus 5.6: core zoom mechanic, gestures, performance, hard bugs.
  - Sonnet 5.6: routine features and tests. If it fails the same task twice, move the task to Opus.
  - Haiku 5.5: lookups.
  - When the owner says their 2x usage has ended, go back to Sonnet by default.
- Never use Fable or anything that needs paid usage credits. The owner is on the $20 Pro plan, so be economical with tokens.
- The lead uses the `mattpocock-skills:grilling` skill when a new product decision comes up.

## Working
- Follow `DESIGN.md` for anything the player sees, and run its checklist before reporting.
- Read `AGENTS.md` before any Expo or React Native work. Where it disagrees with this file or `SPEC.md`, this file and `SPEC.md` win; in particular, no Expo cloud account or service without the owner's say-so.
- Check current official docs before using a library or API; don't rely on memory. Say which page you used.
- Keep game rules free of screen code, and test every rule.
- Run the tests before reporting, and report the real output, including failures.
- Commit and push small steps often to the working branch, so hitting a limit loses nothing.
- Always say what has **not** been tested on a real phone. Simulator, browser and unit tests don't count.

## Never without the owner's say-so
- Spend money, open store accounts, or publish.
- Add network calls, analytics, ads or accounts to phase 1.
- Add an image without a licence record and the owner's approval.
- Copy a player's photo to permanent storage or send it anywhere.
