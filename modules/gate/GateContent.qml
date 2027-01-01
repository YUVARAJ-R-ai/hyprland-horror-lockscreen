import QtQuick
import Quickshell
import Quickshell.Io
import Quickshell.Services.Pam
import qs.core
import qs.services.hunter
import "gate.js" as G

// The Gate's face (spec 5.6): time, Hunter level and rank, quests left, the kanji of the day with
// its reading and meaning, the password line, and a fingerprint sign when enabled. Left of it, the
// look: `Painted.qml` (painted once, then still) or `GateScene.qml` (3D). Any look may fail; the form stays.
Item {
    id: root

    readonly property string moduleId: "gate"
    readonly property var opts: (Settings.module(moduleId) || { options: {} }).options
    property string look: "Painted.qml"
    property bool locked: false
    property bool capsLock: false
    // Async keeps the lock surface instant; it needs a window's incubator (tests run windowless: false).
    property bool asyncScene: true
    property string status: ""
    property bool busy: false
    property bool slow: false         // the check gives no answer; onBusyChanged clears it
    onBusyChanged: slow = false
    property int answerMs: 15000      // rarely the password check never answers; then it is stopped and asked again
    property string _pw: ""
    // Fingerprint attempts this lock; a reader that fails at once (nothing enrolled) must not spin.
    property int fpTries: 0
    property double fpSince: 0
    property string finger: ""       // what the fingerprint sign shows: "" (off) | ready | wrong | none
    property int fails: 0             // wrong passwords in a row; the night look gets worse with each
    readonly property int typed: field.text.length
    readonly property string note: slow ? "Still checking your password." : busy ? "Checking…" : capsLock ? (status + " Caps Lock is on.").trim() : status || (fp.active && fp.messageIsError ? fp.message : "")
    // The night look shows time and password in its own way. If it doesn't come up, the plain form is there.
    readonly property bool night: look === "NightFace.qml" && (art.status === Loader.Ready && art.item ? art.item.ok : art.status !== Loader.Error && !lateLook)
    property bool lateLook: false
    readonly property bool fpActive: fp.active
    readonly property var daily: G.kanjiOfDay(clock.date)
    readonly property int sceneStatus: art.status
    readonly property var picture: art.item
    signal unlocked(bool viaPassword)

    function submit(pw) {
        if (busy || !pw) return
        _pw = pw
        busy = true
        status = ""
        pam.start()
    }

    onLockedChanged: {
        status = ""
        field.text = ""
        if (locked) { fpTries = 0; field.forceActiveFocus(); if (Paths.inHyprland) caps.running = true; finger = ""; if (opts.fingerprint === true) tryFinger() }
        else { if (fp.active) fp.abort() }
    }

    PamContext {
        id: pam
        config: root.opts.pamService || "login"
        configDirectory: root.opts.pamDir || "/etc/pam.d"
        onPamMessage: { if (responseRequired) respond(root._pw) }
        onCompleted: result => {
            root.busy = false
            root._pw = ""
            if (result === PamResult.Success) root.unlocked(true)
            else { root.status = "Wrong password. Try again."; field.text = ""; root.fails++; shake.restart(); if (root.picture && root.picture.wrong) root.picture.wrong(root.fails); if (root.picture && root.picture.repaint) root.picture.repaint(0.62) }
        }
        onError: err => { root.busy = false; root._pw = ""; root.status = "Could not check the password (" + err + ")." }
    }
    function changeLook(step) { if (picture && picture.change) picture.change(step) }
    Timer { interval: 2000; running: root.locked; onTriggered: root.lateLook = true }

    function tryFinger() { if (fpTries >= 3 || !locked) return; fpTries++; fpSince = Date.now(); if (finger !== "none") finger = "ready"; fp.start() }
    // An answer within a second isn't from a touch: no finger is saved, or there is no sensor.
    function fingerFailed() { finger = Date.now() - fpSince < 1000 ? "none" : "wrong"; retry.restart() }
    Timer { id: calm; interval: 1500; onTriggered: if (root.finger === "wrong" && fp.active) root.finger = "ready" }

    PamContext {
        id: fp
        config: root.opts.fpService || "os-rise-fp"
        configDirectory: root.opts.pamDir || "/etc/pam.d"
        onCompleted: result => { if (result === PamResult.Success) root.unlocked(false); else root.fingerFailed() }
        onError: err => root.fingerFailed()
        onPamMessage: { root.finger = messageIsError ? "wrong" : "ready"; if (messageIsError) calm.restart() }   // a wrong touch: it goes on listening
    }

    // The picture is only decoration: it loads on its own, and nothing below depends on it.
    Rectangle { anchors.fill: parent; color: Theme.shade }
    Loader {
        id: art
        anchors.fill: parent
        active: root.locked
        asynchronous: root.asyncScene
        source: root.look
        onLoaded: { if ("gate" in item) item.gate = root; if ("embersPerSecond" in item) item.embersPerSecond = root.opts.embers || 18 }
    }
    Rectangle {   // keeps the form readable over a full picture
        visible: root.look === "GateScene.qml"
        anchors.fill: parent
        gradient: Gradient {
            orientation: Gradient.Horizontal
            GradientStop { position: 0.35; color: "transparent" }
            GradientStop { position: 0.62; color: Qt.alpha(Theme.shade, 0.82) }
        }
    }

    FontLoader { id: garamond; source: Worlds.worlds.thrones ? "file://" + Worlds.worlds.thrones.base + "/garamond.ttf" : "" }

    // The ground is always near-black, so the colours are the fixed base ones, not the world's (some are light).
    Item {
        id: form
        opacity: root.night ? 0 : 1       // unseen, never hidden: a hidden field would lose the keyboard
        readonly property real u: Math.max(0.8, root.height / 950)   // the size it was drawn at
        readonly property color alarm: Qt.tint(Theme.base.you, Qt.alpha(Theme.base.hotFg, 0.45))
        // World fonts are variable and ignore font.weight; Saira would come out thin. Other fonts ignore this.
        readonly property var axes: ({ wght: 500 })
        readonly property string face: garamond.status === FontLoader.Ready ? garamond.name : Theme.fontRead
        x: root.width * 0.6
        y: (root.height - height) / 2
        width: Math.min(root.width * 0.34, 420 * u)
        height: col.height

        Column {
            id: col
            width: parent.width
            Text { textFormat: Text.PlainText; text: ((Settings.module("bar") || {}).options || {}).clock24h ? Qt.formatDateTime(clock.date, "HH:mm") : Qt.formatDateTime(clock.date, "h:mm AP").split(" ")[0]; font.family: form.face; font.variableAxes: form.axes; font.pixelSize: 96 * form.u; font.letterSpacing: -2; color: Theme.base.paper }
            Text { textFormat: Text.PlainText; text: Qt.formatDateTime(clock.date, "dddd d MMMM"); font.family: form.face; font.variableAxes: form.axes; font.pixelSize: 20 * form.u; color: Qt.alpha(Theme.base.paper, 0.78) }
            Text {
                textFormat: Text.PlainText
                visible: !Hunter.view.offline
                topPadding: 6
                text: "Level " + Hunter.view.level + ", rank " + Hunter.view.rank + (Hunter.view.stale ? "" : ", " + Hunter.view.left + (Hunter.view.left === 1 ? " quest left" : " quests left"))
                font.family: form.face; font.variableAxes: form.axes; font.pixelSize: 18 * form.u; color: Theme.base.agent
            }
            Item { width: 1; height: 34 * form.u }
            Item {
                id: box
                width: parent.width
                height: 48 * form.u
                transform: Translate { id: jolt }
                Rectangle {
                    anchors { left: parent.left; right: parent.right; bottom: parent.bottom }
                    height: 2
                    color: root.status ? form.alarm : field.activeFocus ? Theme.base.you : Qt.darker(Theme.base.you, 1.6)
                }
                TextInput {
                    id: field
                    anchors { fill: parent; rightMargin: ring.visible ? 48 : 0 }
                    verticalAlignment: TextInput.AlignVCenter
                    clip: true
                    focus: true
                    echoMode: TextInput.Password
                    passwordCharacter: "•"
                    font.family: form.face; font.variableAxes: form.axes; font.pixelSize: 24 * form.u; font.letterSpacing: text ? 3 : 0
                    color: Theme.base.hotFg
                    enabled: !root.busy
                    Accessible.name: "Password"
                    onAccepted: root.submit(text)
                    onTextEdited: root.status = ""
                    Keys.onTabPressed: root.changeLook(1)
                    Keys.onBacktabPressed: root.changeLook(-1)
                    Keys.onReleased: event => { if (event.key === Qt.Key_CapsLock) caps.running = true }
                    Text { textFormat: Text.PlainText; visible: !field.text; anchors.verticalCenter: parent.verticalCenter; text: root.busy ? "Checking…" : "Password"; font.family: form.face; font.variableAxes: form.axes; font.pixelSize: 24 * form.u; color: Qt.alpha(Theme.base.paper, 0.6) }
                }
                FingerSign {
                    id: ring
                    visible: root.finger !== ""
                    anchors { right: parent.right; verticalCenter: parent.verticalCenter }
                    state_: root.finger
                }
            }
            Text {
                textFormat: Text.PlainText
                topPadding: 12
                height: 44 * form.u
                width: parent.width
                text: root.busy && !root.slow ? "" : root.note || (fp.active ? "Touch the sensor" : "")
                wrapMode: Text.Wrap
                font.family: form.face; font.variableAxes: form.axes; font.pixelSize: 18 * form.u
                color: root.status ? form.alarm : root.capsLock ? Theme.base.amber : Qt.alpha(Theme.base.paper, 0.7)
            }
        }
        SequentialAnimation {
            id: shake
            NumberAnimation { target: jolt; property: "x"; to: -12; duration: Theme.motion.fade / 2 }
            NumberAnimation { target: jolt; property: "x"; to: 10; duration: Theme.motion.fade / 2 }
            NumberAnimation { target: jolt; property: "x"; to: -5; duration: Theme.motion.fade / 2 }
            NumberAnimation { target: jolt; property: "x"; to: 0; duration: Theme.motion.fade / 2 }
        }
    }

    Row {   // the kanji of the day
        visible: !root.night
        x: form.x
        anchors { bottom: parent.bottom; bottomMargin: root.height * 0.07 }
        spacing: 18
        Text { textFormat: Text.PlainText; text: root.daily.k; font.family: Theme.fontKanji; font.pixelSize: 52 * form.u; color: Theme.base.paper }
        Column {
            anchors.verticalCenter: parent.verticalCenter
            Text { textFormat: Text.PlainText; text: root.daily.meaning; font.family: form.face; font.variableAxes: form.axes; font.pixelSize: 20 * form.u; color: Theme.base.paper }
            Text { textFormat: Text.PlainText; text: root.daily.reading; font.family: form.face; font.variableAxes: form.axes; font.pixelSize: 17 * form.u; color: Qt.alpha(Theme.base.paper, 0.6) }
        }
    }

    Process {   // Hyprland knows the Caps Lock state; asked when the lock opens and when the key is let go
        id: caps
        command: ["hyprctl", "-j", "devices"]
        stdout: StdioCollector { onStreamFinished: root.capsLock = G.capsOn(text) }
    }

    Timer { id: retry; interval: 800; onTriggered: root.tryFinger() }   // a pause between tries; at most 3
    // Quickshell's PAM helper can hang (2 of 15,000 checks in a stress run); nix/parts/lock.nix has the key.
    Timer { interval: 8000; running: root.busy; onTriggered: root.slow = true }
    Timer {   // giving up never unlocks: it only gives the password field back
        interval: root.answerMs
        running: root.busy
        onTriggered: {
            pam.abort()
            root.busy = false
            root._pw = ""
            root.status = "The check gave no answer. Type your password again."
            field.text = ""
            field.forceActiveFocus()
        }
    }
    SystemClock { id: clock; precision: SystemClock.Minutes }
}
