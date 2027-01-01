import QtQuick
import Quickshell.Hyprland

// A key bound in Hyprland: bind = MODS, KEY, global, hyprland-horror-lockscreen:<name>
Item {
    id: s
    property string name: ""
    property string description: ""
    signal pressed()
    GlobalShortcut { appid: "hyprland-horror-lockscreen"; name: s.name; description: s.description; onPressed: s.pressed() }
}
