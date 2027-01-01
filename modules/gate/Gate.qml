pragma ComponentBehavior: Bound
import QtQuick
import Quickshell
import Quickshell.Io
import Quickshell.Wayland
import qs.core
import qs.services.notifs
import qs.services.phone
import "gate.js" as G

// The Gate (spec 5.6): the session lock. Locks from Super+L (os-rise:lock), `qs ipc call gate lock`,
// the Bus, hypridle's lock_cmd (patch 07), or the phone leaving. A lock is also a break: the
// held ravens land. If qs ever dies while locked, Hyprland keeps the screen locked and
// misc:allow_session_lock_restore (set by the module) lets a restarted cockpit take over.
// After unlocking, the Entry (Entry.qml) plays over the desktop; it never holds anything back.
Scope {
    id: gate

    readonly property string moduleId: "gate"
    readonly property var opts: (Settings.module(moduleId) || { options: {} }).options
    readonly property var phoneOpts: (Settings.module("phone") || { options: {} }).options   // lockWhenAway, unlockNear
    property string look: "Painted.qml"
    property bool passwordSinceBoot: false
    // Entry: made shortly after locking so it waits under the lock, or at the start of the session.
    property bool entryWanted: false
    readonly property var picture: entry.item
    property int entryMs: 0        // over 0: playing
    property var leaving: null     // the night look's last moment, so the entry goes on from there

    function lockNow() {
        if (lock.locked) return
        endEntry()
        leaving = null
        lock.locked = true
        Bus.locked = true
        Notifs.release("lock")
        if (opts.entry !== false) prepare.restart()
    }
    // The desktop is free first; the entry only plays on top of it.
    function open() {
        if (!lock.locked) return
        lock.locked = false
        Bus.locked = false
        prepare.stop()
        if (entryWanted) play(900)
    }
    function play(ms) { entryMs = ms; entryWanted = true; entryLimit.interval = ms + 1500; entryLimit.restart(); begin() }
    function begin() { if (entryMs > 0 && picture) picture.play(entryMs, leaving) }
    onPictureChanged: begin()
    function endEntry() { entryLimit.stop(); entryMs = 0; entryWanted = false }

    Timer { id: prepare; interval: 700; onTriggered: gate.entryWanted = true }
    Timer { id: entryLimit; onTriggered: gate.endEntry() }   // whatever happens, the picture goes away
    LazyLoader {
        id: entry
        active: gate.entryWanted
        source: "Entry.qml"
    }
    Connections { target: entry.item; ignoreUnknownSignals: true; function onFinished() { gate.endEntry() } }

    // At the start: if Hyprland is still locked (the cockpit died while locked), take the lock over. Otherwise the
    // first start of a session gets the long entry; later restarts of the cockpit get none.
    FileView { id: seen; path: Paths.runtime + "/entered-" + (Quickshell.env("HYPRLAND_INSTANCE_SIGNATURE") || "none"); blockLoading: true; printErrors: false }
    Component.onCompleted: {   // cover the desktop at once, so it doesn't show before the entry
        if (!Paths.inHyprland || seen.text()) return
        seen.setText("1")
        if (opts.entry === false) return
        entryWanted = true
        entryLimit.interval = 4000
        entryLimit.restart()
    }
    Process {
        id: state
        running: Paths.inHyprland
        command: ["hyprctl", "-j", "locked"]
        stdout: StdioCollector {
            onStreamFinished: {
                if (G.isLocked(text)) gate.lockNow()
                else if (gate.entryWanted && !lock.locked) gate.play(2000)
            }
        }
    }

    WlSessionLock {
        id: lock
        WlSessionLockSurface {
            color: Theme.shade
            GateContent {
                id: content
                anchors.fill: parent
                look: gate.look
                // Made while locking, destroyed on unlock. A binding to lock.locked reads false here and never
                // updates, which left the password field unfocused and the scene unloaded.
                Component.onCompleted: locked = true
                onUnlocked: viaPassword => { if (viaPassword) gate.passwordSinceBoot = true; if (content.picture && content.picture.snapshot) gate.leaving = content.picture.snapshot(); gate.open() }
            }
        }
    }

    Connections {
        target: Phone
        function onAwayChanged() {
            if (G.shouldLockAway(gate.phoneOpts, Phone.away, lock.locked)) gate.lockNow()
            else if (lock.locked && G.canUnlockNear(gate.phoneOpts, !Phone.away && Phone.device !== null, gate.passwordSinceBoot)) gate.open()
        }
    }
    Connections { target: Bus; function onRequest(target, action, arg) { if (target === "gate" && action === "lock") gate.lockNow() } }
    Shortcut { name: "lock"; description: "Lock (the Gate)"; onPressed: gate.lockNow() }
    IpcHandler { target: "gate"; function lock(): string { gate.lockNow(); return "locked" } }
}
