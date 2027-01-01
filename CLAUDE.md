# Rules for this repo

This is one part of OS Rise. OS Rise takes its newest version from GitHub (branch `main`), tests it, and only then uses it.

- Work here, never in the copy inside OS Rise: the next update would overwrite it, and OS Rise's check refuses it.
- Push to `main` only what works. Bigger work: a branch, merged when it is done.
- These paths are copied into OS Rise, so keep their names: `modules/gate`, `tests/tst_gate.qml`, `tools/make-shaders`, `assets/sounds/scare1.wav`, `assets/sounds/scare2.wav`, `assets/sounds/scare3.wav`. If one must move, change `parts.json` in OS Rise too.
- Everything else here (guide, flake, stand-ins) stays here.
- Before a push: `QT_QPA_PLATFORM=offscreen qmltestrunner -input tests`, then look at it on a hidden desktop (see README).
- Never commit private things: fingerprint scans, film or game pictures, names, mail addresses, keys.
- Never run a test on the owner's real desktop. Use the repo `hidden-desktop`.
