pragma ComponentBehavior: Bound
import QtQuick
import Quickshell
import Quickshell.Wayland
import qs.core
import "gate.js" as G

// Entry: the lock picture leaves in the world's way, over a desktop that is already usable. It waits under
// the lock (so the desktop never flashes first), takes no key and no click, and is destroyed at the end.
Scope {
    id: entry

    property real p: 0
    signal finished()
    readonly property var gate: Settings.module("gate") || { variant: "", options: {} }
    readonly property bool night: gate.variant === "night"
    property var from: null           // where the lock screen's picture was
    function play(ms, last) { from = last || null; run.duration = night ? Math.min(ms, 1100) : ms; run.start() }

    NumberAnimation { id: run; target: entry; property: "p"; from: 0.05; to: 1; onFinished: entry.finished() }

    Variants {
        model: Quickshell.screens
        PanelWindow {
            required property var modelData
            screen: modelData
            anchors { top: true; bottom: true; left: true; right: true }
            exclusionMode: ExclusionMode.Ignore
            color: "transparent"
            mask: Region {}
            WlrLayershell.layer: WlrLayer.Overlay
            WlrLayershell.keyboardFocus: WlrKeyboardFocus.None
            WlrLayershell.namespace: "os-rise-entry"
            NightScene {   // the night look: through the eye, into the hole; the desktop shows where it opens
                id: scene
                anchors.fill: parent
                visible: entry.night
                live: entry.night && entry.from !== null
                solid: true
                design: { const d = G.scene(entry.from ? entry.from.design : entry.gate.options.design).id; return pictureKnown ? G.usable(d, havePicture) : d }
                t: 9
                time: Qt.formatDateTime(new Date(), "h:mm AP").split(" ")[0]
                open: { const p = Math.max(0, (entry.p - 0.05) / 0.95); return p * p * (3 - 2 * p) }
                Connections { target: entry; function onFromChanged() { if (entry.from) scene.restore(entry.from) } }
            }
            Rectangle {
                id: picture
                visible: !entry.night
                anchors.fill: parent
                color: Theme.shade
                Painted { anchors.fill: parent; still: true }
            }
            ShaderEffectSource { id: shot; sourceItem: entry.night ? null : picture; hideSource: true; visible: false }
            ShaderEffect {   // if it cannot run, nothing is drawn and the desktop simply shows
                anchors.fill: parent
                visible: !entry.night
                property variant source: shot
                property real p: entry.p
                property size size: Qt.size(width, height)
                property real kind: G.entryKind(Worlds.world.transition)
                fragmentShader: "shaders/entry.frag.qsb"
            }
        }
    }
}
