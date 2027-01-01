pragma Singleton
import QtQuick
import Quickshell

// The colours and fonts the lock screen uses. Change them here.
Singleton {
    readonly property var base: ({ you: "#c8321f", agent: "#4cc3ff", paper: "#e9e1cf", amber: "#e0a030", hotFg: "#fff6e8" })
    readonly property color shade: "#000000"
    readonly property color ink: "#0e0c0b"
    readonly property color ember: "#ff7a2f"
    readonly property string fontRead: "Noto Serif"
    readonly property string fontKanji: "Noto Serif CJK JP"
    readonly property var motion: ({ fade: 150 })
}
