# Rules for this repo

This is one part of Enma, the desktop in the folder `My_os_rise` (in its code it is still called OS Rise). Enma takes its newest version from GitHub (branch `main`), tests it, and only then uses it.

- Work here, never in the copy inside Enma: the next update would overwrite it, and Enma's check refuses it.
- Push to `main` only what works. Bigger work: a branch, merged when it is done.
- These paths are copied into Enma, so keep their names: `modules/gate`, `tests/tst_gate.qml`, `tools/make-shaders`, `assets/sounds/scare1.wav`, `assets/sounds/scare2.wav`, `assets/sounds/scare3.wav`. If one must move, change `parts.json` in Enma too.
- Everything else here (guide, flake, stand-ins) stays here.
- Before a push: `QT_QPA_PLATFORM=offscreen qmltestrunner -input tests`, then look at it on a hidden desktop (see README).
- Never commit private things: fingerprint scans, names, mail addresses, keys. The wallpapers are public since 2 January 2027, but live in the branch `gallery` of Enma, not here.
- Never run a test on the owner's real desktop. Use the repo `headless-hyprland`.
