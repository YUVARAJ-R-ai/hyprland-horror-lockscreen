import QtQuick
import Quickshell.Hyprland

// A key bound in Hyprland: bind = MODS, KEY, global, os-rise-lock:<name>
Item {
    id: s
    property string name: ""
    property string description: ""
    signal pressed()
    GlobalShortcut { appid: "os-rise-lock"; name: s.name; description: s.description; onPressed: s.pressed() }
}
