# Hyprland Horror Lockscreen

An animated horror lock screen for Hyprland, made with [Quickshell](https://quickshell.org). It watches you type, and it doesn't like wrong passwords.

> **Warning:** it has sudden scares, loud sounds and flashing pictures (never more than three flashes a second). The sounds can be turned off, the scares can't.

![The lock screen in action: the corridor, the thing, the eye and the horizon](docs/media/lockscreen.webp)

[Watch it sharper, as a video (26 seconds, no sound)](https://github.com/YUVARAJ-R-ai/hyprland-horror-lockscreen/raw/main/docs/media/lockscreen.mp4)

## The designs

Press **Tab** on the lock screen for the next one, **Shift+Tab** for the one before. Your choice is remembered.

| | |
|---|---|
| ![The corridor](docs/media/corridor.webp) **The corridor.** Somebody stands at the end. Each letter brings them closer. | ![The thing](docs/media/thing.webp) **The thing.** Liquid metal that slowly becomes a face while you type. |
| ![The eye](docs/media/eye.webp) **The eye.** It looks at your mouse, and you can see who is mirrored in it. | ![The horizon](docs/media/horizon.webp) **The horizon.** A black hole that pulls at the clock. |

Three more designs need a picture of your own and only show inside Enma.

- **A wrong password:** everything goes black, then it hits. It gets worse with each mistake in a row.
- **The right password:** the design opens onto your desktop.
- **After 30 seconds without a key** the picture rests, to save the battery.
- **If a design can't be drawn,** a plain password field shows instead.

## What you need

- Hyprland 0.52 or newer. Tested only on 0.52.1, with AMD graphics and a 1920x1200 screen.
- Quickshell 0.2.1 with Qt 6.10 and Qt Quick 3D. The Nix package brings them along.
- PipeWire (`pw-play`) for the sounds.

## Install

**With Nix:**

```bash
nix run github:YUVARAJ-R-ai/hyprland-horror-lockscreen           # start it; leave it running
nix run github:YUVARAJ-R-ai/hyprland-horror-lockscreen -- lock   # lock now
```

**Without Nix:** clone this repo and run `qs -p /path/to/hyprland-horror-lockscreen`. Lock with `qs -p /path/to/hyprland-horror-lockscreen ipc call gate lock`. Not tested on other distributions yet.

**In `hyprland.conf`:**

```ini
exec-once = nix run github:YUVARAJ-R-ai/hyprland-horror-lockscreen
bind = SUPER, L, global, hyprland-horror-lockscreen:lock
misc {
    allow_session_lock_restore = true   # another locker can take over if this one crashes
}
```

## Before you rely on it

Try your password once while you have a second way in. If the lock screen ever crashes, Hyprland **keeps the screen locked** on purpose. Then:

1. Press Ctrl+Alt+F3 and log in on the text console.
2. Run `hyprctl --instance 0 dispatch exec hyprlock` (hyprlock must be installed) and unlock with it.

## Settings

In `~/.config/hyprland-horror-lockscreen/settings.json`, for example `{"design": "eye", "scareSound": false}`:

| Setting | Default | What it does |
|---|---|---|
| `design` | `corridor` | `corridor`, `thing`, `eye` or `horizon` |
| `scareSound` | `true` | a sound with a wrong password |
| `pamService` | `login` | the PAM service that checks the password |
| `fingerprint` | `false` | also accept a finger; a sign beside the password shows whether the sensor is listening |
| `fpService` | `os-rise-fp` | the PAM service that checks the finger |

For the finger you need fprintd, a saved finger, and a PAM service with `pam_fprintd.so`. Use a service of its own, so the password never has to wait for the sensor.

Colours and fonts are in `core/Theme.qml`.

## How it works

- `modules/gate/GateContent.qml` holds the password field and talks to PAM. It never depends on the picture.
- `modules/gate/NightScene.qml` runs the designs; each is a shader in `modules/gate/shaders/`.
- After changing a shader, run `tools/make-shaders` (needs `qsb` from Qt Shader Tools).
- `core/` and `services/` are small stand-ins for what Enma provides.
- Tests: `QT_QPA_PLATFORM=offscreen qmltestrunner -input tests`.

## Part of Enma

This is one part of [Enma](https://github.com/YUVARAJ-R-ai/enma-hyprland), a complete Hyprland desktop. Enma takes new versions from here once its own tests pass. Its other parts: [dock and themes](https://github.com/YUVARAJ-R-ai/hyprland-animated-dock), [desktop control for AI agents](https://github.com/YUVARAJ-R-ai/hyprland-computer-use), [invisible desktop for tests](https://github.com/YUVARAJ-R-ai/headless-hyprland), [fingerprint driver](https://github.com/YUVARAJ-R-ai/elan-04f3-0903-linux-driver).

## Licence

[MIT](LICENSE): use it, change it and build on it. Keep the copyright notice.
