pragma ComponentBehavior: Bound
import QtQuick
import Quickshell
import qs.core
import qs.services.hunter
import "gate.js" as G

// The night look: the living design, and around it the time, the date and what the password field has to say, each
// placed for its design. The field itself stays in GateContent, unseen but with the keyboard.
Item {
    id: root

    property var gate: null                                   // GateContent
    readonly property bool ok: scene.ok
    readonly property string design: scene.design
    readonly property int typed: gate ? gate.typed : 0
    readonly property string note: gate && gate.note ? gate.note : typed ? "Press Enter" : gate && gate.fpActive ? "Password, or touch the sensor" : "Password"
    readonly property bool alarm: gate !== null && gate.status !== ""
    readonly property string time: ((Settings.module("bar") || {}).options || {}).clock24h ? Qt.formatDateTime(clock.date, "HH:mm") : Qt.formatDateTime(clock.date, "h:mm AP").split(" ")[0]
    readonly property string date: Qt.formatDateTime(clock.date, "dddd d MMMM") + (Hunter.view.offline ? "" : "\nLevel " + Hunter.view.level + ", rank " + Hunter.view.rank)
    readonly property bool hush: scene.black > 0              // everything goes dark with it
    readonly property real w: width
    readonly property real h: height
    readonly property real small: Math.max(15, w * 0.0115)

    function wrong(fails) { scene.fails = fails; scene.scare() }
    function change(step) {
        const next = G.nextScene(scene.design, step, scene.havePicture)
        picked = next
        Settings.put("gate", "design", next)
        scene.t = 0
        name.show()
    }
    function snapshot() { return scene.snapshot() }
    property string picked: ""                                // also works when settings.json cannot be written

    SystemClock { id: clock; precision: SystemClock.Minutes }
    FontLoader { id: garamond; source: Worlds.worlds.thrones ? "file://" + Worlds.worlds.thrones.base + "/garamond.ttf" : "" }

    component T: Text {
        property int weight: 350
        property int stretch: 100
        textFormat: Text.PlainText
        font.family: scene.face; font.variableAxes: ({ wght: weight, wdth: stretch }); font.pixelSize: root.small
        color: Theme.base.paper
    }
    // One mark per letter.
    component Marks: Row {
        id: marks
        property real markWidth: 3
        property real markHeight: 24
        property real round: 0
        property color ink: Theme.base.paper
        height: root.h * 0.03
        spacing: root.small * 0.45
        Repeater {
            model: Math.min(24, root.typed)
            Rectangle {
                id: mark
                anchors.bottom: parent.bottom
                width: marks.markWidth; height: marks.markHeight; radius: marks.round; color: marks.ink
                transformOrigin: Item.Bottom
                NumberAnimation on scale { from: 0; to: 1; duration: Theme.motion.fade; easing.type: Easing.OutBack }
            }
        }
    }
    component Note: Row {
        property alias font: words.font
        spacing: root.small * 0.7
        FingerSign { visible: state_ !== ""; state_: root.gate ? root.gate.finger : ""; size: root.small * 2.1; anchors.verticalCenter: parent.verticalCenter }
        T { id: words; anchors.verticalCenter: parent.verticalCenter; text: root.note; color: root.alarm ? Qt.tint(Theme.base.you, Qt.alpha(Theme.base.hotFg, 0.45)) : Qt.alpha(Theme.base.paper, 0.72) }
    }

    // The stare: the time stands behind the blood.
    T {
        visible: root.design === "stare"
        anchors.centerIn: parent
        text: root.time; weight: 100; font.pixelSize: root.w * 0.40; font.letterSpacing: -root.w * 0.018; color: Qt.alpha(Theme.base.paper, 0.19)
    }

    NightScene {
        id: scene
        anchors.fill: parent
        design: { const d = G.scene(root.picked || (root.gate && root.gate.opts.design)).id; return pictureKnown ? G.usable(d, havePicture) : d }
        letters: root.typed
        time: root.time
        onHit: fails => { if (root.gate && root.gate.opts.scareSound !== false) Sounds.always("scare" + Math.min(3, fails), 0.6) }
    }

    Item {
        anchors.fill: parent
        visible: !root.hush

        T { visible: root.design === "stare"; x: root.w * 0.032; y: root.h - height - root.w * 0.032; text: root.date; color: Qt.alpha(Theme.base.paper, 0.72) }
        Column {
            visible: root.design === "stare"
            x: root.w * 0.968 - width; y: root.h - height - root.w * 0.032
            spacing: root.small * 0.6
            Marks { anchors.right: parent.right; markWidth: root.small * 0.62; markHeight: root.small * 0.85; round: markWidth / 2; ink: Theme.base.you }
            Note { anchors.right: parent.right }
        }

        Column {
            visible: root.design === "signal"
            x: root.w * 0.05; y: root.h - height - root.w * 0.045
            T { text: root.time; weight: 200; font.pixelSize: root.w * 0.066 }
            T { text: root.date; color: Qt.alpha(Theme.base.paper, 0.72) }
            Item { width: 1; height: root.h * 0.03 }
            Marks { markWidth: 3; markHeight: root.small * 1.6; ink: Theme.base.you; spacing: root.small * 0.38 }
            Item { width: 1; height: root.small * 0.7 }
            Note {}
        }

        Column {
            visible: root.design === "cell"
            x: root.w * 0.94 - width; y: root.w * 0.045
            T { anchors.right: parent.right; text: root.time; weight: 400; font.family: garamond.status === FontLoader.Ready ? garamond.name : Theme.fontRead; font.pixelSize: root.w * 0.072 }
            T { anchors.right: parent.right; horizontalAlignment: Text.AlignRight; text: root.date; font.family: garamond.name; font.pixelSize: root.small * 1.25; color: Qt.alpha(Theme.base.paper, 0.6) }
        }
        Column {
            visible: root.design === "cell"
            x: root.w * 0.94 - width; y: root.h - height - root.w * 0.045
            spacing: root.small * 0.6
            Row {   // days scratched into a wall: four strokes and one across
                anchors.right: parent.right
                spacing: root.small * 1.1
                Repeater {
                    model: Math.ceil(Math.min(24, root.typed) / 5)
                    Item {
                        id: five
                        required property int index
                        readonly property int count: Math.min(5, Math.min(24, root.typed) - index * 5)
                        width: root.small * 2.6; height: root.small * 2.2
                        Repeater {
                            model: Math.min(4, five.count)
                            Rectangle { required property int index; x: root.small * 0.7 * index; width: 3; height: five.height; rotation: [2, -3, 1, 4][index]; antialiasing: true; radius: 1.5; color: Qt.lighter(Theme.base.agent, 1.5) }
                        }
                        Rectangle { visible: five.count === 5; anchors.centerIn: parent; width: 3; height: five.width * 1.2; rotation: 62; antialiasing: true; radius: 1.5; color: Qt.lighter(Theme.base.agent, 1.5) }
                    }
                }
            }
            Note { anchors.right: parent.right; font.family: garamond.name; font.pixelSize: root.small * 1.25 }
        }

        Column {
            visible: root.design === "eye"
            opacity: Math.max(0, 1 - scene.wrong * 4)
            x: root.w / 2 - width / 2 + scene.gaze.x * root.h; y: root.h / 2 - height / 2 + scene.gaze.y * root.h
            T { anchors.horizontalCenter: parent.horizontalCenter; text: root.time; weight: 200; font.pixelSize: root.h * 0.082 }
            T { anchors.horizontalCenter: parent.horizontalCenter; horizontalAlignment: Text.AlignHCenter; text: root.date; font.pixelSize: root.h * 0.0165; color: Qt.alpha(Theme.base.paper, 0.68) }
        }
        Column {
            visible: root.design === "eye" || root.design === "corridor"
            anchors.horizontalCenter: parent.horizontalCenter
            y: root.h * 0.96 - height
            spacing: root.small * 0.6
            Marks {
                anchors.horizontalCenter: parent.horizontalCenter
                markWidth: root.design === "eye" ? 3 : root.small * 1.4; markHeight: root.design === "eye" ? root.small * 1.4 : 4
                ink: root.design === "eye" ? Theme.base.paper : Qt.lighter(Theme.base.paper, 1.1)
            }
            Note { anchors.horizontalCenter: parent.horizontalCenter }
            T { visible: root.design === "corridor"; anchors.horizontalCenter: parent.horizontalCenter; horizontalAlignment: Text.AlignHCenter; text: root.date; color: Qt.alpha(Theme.base.paper, 0.5) }
        }

        Column {
            visible: root.design === "horizon"
            x: root.w * 0.055; y: root.h / 2 - height / 2
            T {   // the hole pulls at it
                text: root.time; weight: 100; stretch: 125; font.pixelSize: root.w * 0.10; font.letterSpacing: -root.w * 0.003
                transform: [
                    Scale { origin.x: 0; origin.y: root.w * 0.06; xScale: 1 + scene.wrong * 0.9; yScale: 1 - scene.wrong * 0.55 },
                    Rotation { origin.x: 0; axis { x: 0; y: 1; z: 0 } angle: scene.wrong * 42 },
                    Translate { x: scene.wrong * root.w * 0.10 }
                ]
            }
            T { text: root.date; color: Qt.alpha(Theme.base.paper, 0.72) }
        }
        Column {
            visible: root.design === "horizon"
            x: root.w * 0.057; y: root.h * 0.95 - height
            spacing: root.small * 0.6
            Marks { markWidth: root.small * 0.45; markHeight: markWidth; round: markWidth / 2; ink: Theme.base.amber }
            Note {}
        }

        // The thing: it is between the hours and the minutes.
        T { visible: root.design === "thing"; x: root.w * 0.045; y: root.h / 2 - height / 2; text: root.time.split(":")[0]; weight: 100; stretch: 75; font.pixelSize: root.w * 0.235; color: Qt.alpha(Theme.base.paper, 0.86) }
        T { visible: root.design === "thing"; x: root.w * 0.955 - width; y: root.h / 2 - height / 2; text: root.time.split(":")[1] || ""; weight: 100; stretch: 75; font.pixelSize: root.w * 0.235; color: Qt.alpha(Theme.base.paper, 0.86) }
        T { visible: root.design === "thing"; x: root.w * 0.046; y: root.h * 0.95 - height; text: root.date; color: Qt.alpha(Theme.base.paper, 0.6) }
        Column {
            visible: root.design === "thing"
            x: root.w * 0.954 - width; y: root.h * 0.95 - height
            spacing: root.small * 0.6
            Marks { anchors.right: parent.right; markWidth: 4; markHeight: root.small * 1.4; round: 2 }
            Note { anchors.right: parent.right }
        }

        // Which design this is, and how to get another. Shown at first, after a change and when the mouse moves.
        Row {
            id: name
            property bool shown: true
            function show() { shown = true; away.restart() }
            anchors.horizontalCenter: parent.horizontalCenter
            y: root.h * 0.035
            spacing: root.small * 0.4
            opacity: shown ? 1 : 0
            Behavior on opacity { NumberAnimation { duration: Theme.motion.fade } }
            Timer { id: away; interval: 4000; running: true; onTriggered: name.shown = false }
            component Arrow: T {
                id: arrow
                property int step: 1
                width: root.small * 2.6; height: width
                horizontalAlignment: Text.AlignHCenter; verticalAlignment: Text.AlignVCenter
                text: step > 0 ? "›" : "‹"
                font.pixelSize: root.small * 1.7
                Accessible.role: Accessible.Button
                Accessible.name: step > 0 ? "Next design" : "Previous design"
                color: Qt.alpha(Theme.base.paper, over.containsMouse ? 1 : 0.7)
                MouseArea { id: over; anchors.fill: parent; hoverEnabled: true; enabled: name.shown; cursorShape: Qt.PointingHandCursor; onClicked: root.change(arrow.step); onPositionChanged: name.show() }
            }
            Rectangle { parent: name.parent; z: -1; x: name.x - root.small; y: name.y - root.small * 0.3; width: name.width + root.small * 2; height: name.height + root.small * 0.6; radius: height / 2; opacity: name.opacity; color: Qt.alpha(Theme.shade, 0.72) }
            Arrow { step: -1 }
            Column {
                anchors.verticalCenter: parent.verticalCenter
                T { anchors.horizontalCenter: parent.horizontalCenter; text: scene.scene.name; weight: 500; font.pixelSize: root.small * 1.1 }
                T { anchors.horizontalCenter: parent.horizontalCenter; text: "Tab for the next one"; font.pixelSize: root.small * 0.85; color: Qt.alpha(Theme.base.paper, 0.7) }
            }
            Arrow { step: 1 }
        }
    }

    HoverHandler {
        cursorShape: root.design === "cell" && !name.shown ? Qt.BlankCursor : Qt.ArrowCursor   // there the mouse is the lamp
        property point was: Qt.point(-1, -1)
        onPointChanged: {
            const p = point.position
            if (was.x >= 0 && (p.x !== was.x || p.y !== was.y)) { scene.look(p.x, p.y); if (Math.abs(p.x - was.x) + Math.abs(p.y - was.y) > 3) name.show() }
            was = Qt.point(p.x, p.y)
        }
    }
}
