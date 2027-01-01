import QtQuick
import qs.core
import "gate.js" as G

// One of the seven designs, drawn by its shader. It moves while somebody is there and comes to rest after a while,
// so a laptop that lies locked for an hour does not draw for an hour.
Item {
    id: root

    property string design: "eye"
    property bool live: true
    property bool solid: false            // over the desktop: nothing shows through until `open` lets it
    property real open: 0                 // 0 locked, 1 gone
    property int letters: 0
    property int fails: 0
    readonly property bool havePicture: pic.status === Image.Ready && ord.status === Image.Ready
    readonly property bool owned: Object.values(Worlds.worlds).some(w => w.personal === true)   // the picture comes with the personal worlds
    readonly property bool pictureKnown: havePicture || !owned || pic.status === Image.Error || ord.status === Image.Error
    readonly property var scene: G.scene(design)
    readonly property bool ok: effect.status !== ShaderEffect.Error
    readonly property bool resting: pace <= 0
    readonly property alias effectItem: effect
    readonly property vector2d gaze: effect.gaze
    readonly property real wrong: effect.wrong
    property real black: 0
    property real close: 0

    property real t: 0
    property real quiet: 0                // seconds since the last key or mouse move
    readonly property real pace: Math.max(0, Math.min(1, (30 - quiet) / 3))
    property real scareMs: -1
    property point aim: Qt.point(0, 0)    // where the mouse is, -1 to 1
    property real stillFor: 9             // seconds since the mouse moved: then it looks around by itself
    signal hit(int fails)

    onLettersChanged: { wake(); if (letters > seen) effect.key = 1; seen = letters }
    property int seen: 0
    function wake() { quiet = 0 }
    function look(x, y) { aim = Qt.point(x / width * 2 - 1, y / height * 2 - 1); stillFor = 0; wake() }
    function scare() { wake(); scareMs = 0; hit(fails) }
    function snapshot() { return { design: design, t: t, x: effect.mouse.x, y: effect.mouse.y, len: effect.len } }
    function restore(s) { t = s.t; effect.mouse = Qt.vector2d(s.x, s.y); effect.len = s.len; place(0) }
    function hash(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) }
    function place(w) {
        const j = Math.floor(t * 1.4), o = open
        effect.gaze = Qt.vector2d((effect.mouse.x * 0.20 + (hash(j) - 0.5) * 0.012) * (1 - o), (effect.mouse.y * 0.085 + (hash(j + 50) - 0.5) * 0.010) * (1 - o))
        effect.pup = (0.128 + 0.055 * Math.min(effect.len, 12) / 12 + 0.02 * effect.key + 0.004 * Math.sin(t * 1.7)) * (1 - w * 0.42) + o * o * 1.4
    }
    function step(dt) {
        quiet += dt; stillFor += dt
        const d = dt * pace, ease = (speed) => 1 - Math.exp(-d * speed)
        t += d
        const to = stillFor < 2.6 ? aim : Qt.point(0.62 * Math.sin(t * 0.31 + 0.6), 0.42 * Math.sin(t * 0.47)), k = ease(design === "eye" ? 11 : design === "cell" ? 5.5 : 3)
        effect.mouse = Qt.vector2d(effect.mouse.x + (to.x - effect.mouse.x) * k, effect.mouse.y + (to.y - effect.mouse.y) * k)
        effect.key *= Math.exp(-dt * 5)
        effect.len += (letters + 2.2 * Math.min(3, fails) - effect.len) * (1 - Math.exp(-dt * (design === "corridor" ? 16 : 6)))   // it remembers every wrong password
        if (scareMs >= 0) {
            scareMs += dt * 1000
            const s = G.scare(scareMs, fails)
            effect.wrong = s.wrong; black = s.black; close = s.close
            if (s.done) scareMs = -1
        }
        place(effect.wrong)
    }

    // rule-exception: R4 a living picture; it stops 30 s after the last key or mouse move, and with the lock
    FrameAnimation { running: root.live && !root.resting && root.visible; onTriggered: root.step(Math.min(0.05, frameTime)) }

    // The owner's lock picture, and what is made from it once.
    Image { id: pic; source: root.owned ? "file://" + Worlds.dir + "/lock/john.jpg" : ""; asynchronous: true; mipmap: true; visible: false }
    Image { id: ord; source: root.owned ? "file://" + Worlds.dir + "/lock/john-order.png" : ""; asynchronous: true; mipmap: true; visible: false }
    component Uniforms: ShaderEffect {
        property real t; property real key; property real len; property real wrong; property real open; property real sm; property real pup: 0.128
        property real dread; property real solid
        property vector2d res: Qt.vector2d(width, height)
        property vector2d mouse; property vector2d gaze
        blending: false
    }
    readonly property bool painted: scene.picture && havePicture
    Uniforms { id: packer; width: 1024; height: 1280; visible: false; property variant picture: pic; property variant order: ord; fragmentShader: root.painted ? "shaders/pack.frag.qsb" : "" }
    ShaderEffectSource { id: pack; sourceItem: root.painted ? packer : null; mipmap: true; visible: false; width: 1; height: 1 }
    Uniforms { id: plaster; width: effect.width; height: effect.height; visible: false; property variant tex: pack; fragmentShader: root.painted && root.design === "cell" ? "shaders/cellwall.frag.qsb" : "" }
    ShaderEffectSource { id: wall; sourceItem: root.painted && root.design === "cell" ? plaster : null; visible: false; width: 1; height: 1 }

    // The clock that hangs in the corridor.
    FontLoader { id: saira; source: Worlds.worlds.ironman ? "file://" + Worlds.worlds.ironman.base + "/saira.ttf" : "" }
    readonly property string face: saira.status === FontLoader.Ready ? saira.name : Theme.fontRead
    property string time: ""
    Rectangle {
        id: sign; width: 512; height: 198; visible: false; color: Theme.shade
        Text { textFormat: Text.PlainText; anchors.centerIn: parent; text: root.time; font.family: root.face; font.pixelSize: 176; font.variableAxes: ({ wght: 600 }); color: Theme.base.paper }
    }
    ShaderEffectSource { id: signs; sourceItem: root.design === "corridor" ? sign : null; mipmap: true; visible: false; width: 1; height: 1 }

    Item {
        anchors.fill: parent
        scale: 1 + root.close
        Uniforms {
            id: effect
            width: Math.ceil(root.width * root.scene.scale); height: Math.ceil(root.height * root.scene.scale)
            transformOrigin: Item.TopLeft
            scale: root.width / Math.max(1, width)
            layer.enabled: root.scene.scale < 1
            layer.smooth: true
            blending: true
            t: root.t + 20
            open: root.open
            sm: Math.min(1, root.t / (root.design === "stare" || root.design === "cell" ? 2.4 : root.design === "signal" ? 2.2 : 1.5))
            dread: Math.min(3, root.fails) / 3
            solid: root.solid ? 1 : 0
            property variant tex: root.scene.picture ? pack : signs
            property variant wal: wall
            fragmentShader: root.scene.picture && !root.havePicture ? "" : "shaders/" + root.scene.id + ".frag.qsb"
        }
    }
    Rectangle { anchors.fill: parent; color: Theme.shade; visible: root.black > 0 }
}
