# Hyprland Horror Lockscreen

A living, scary lock screen for Hyprland, made with Quickshell. Part of [Enma](https://github.com/YUVARAJ-R-ai/enma-hyprland).

- **Four designs** that react to your typing: an eye, a black hole, a corridor with somebody in it, and a face of liquid metal. Tab shows the next one, Shift+Tab the one before. Three more need a picture of your own and only show inside Enma.
- **A wrong password:** dead black, then it hits, with a sound. Worse each time in a row. Never more than three flashes a second.
- **The right one:** the design opens onto your desktop.
- After 30 seconds without a key the picture rests, to save the battery. If a design can't be drawn, a plain password field shows.

## Use it

```bash
nix run .            # start it with your session (exec-once)
nix run . -- lock    # lock now
```
A key in hyprland.conf: `bind = SUPER, L, global, hyprland-horror-lockscreen:lock`

Add `misc { allow_session_lock_restore = true }`, so a restarted lock screen can take over if it ever crashes. **Try the password once while you have a second way in** (another console).

Settings are in `~/.config/hyprland-horror-lockscreen/settings.json`, for example `{"design": "eye", "scareSound": false}`. All of them are in `modules/gate/module.json`. The password is checked by the PAM service `login`.

## Licence

Not chosen yet, so for now all rights are reserved.
