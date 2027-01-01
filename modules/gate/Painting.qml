import QtQuick

// The picture of the lock screen, painted once and then still. With `picture` and `order` it paints the
// owner's own picture; without them (or if they fail to load) an ink circle with the world's mark.
// Only plain Qt here: the login screen (nix/boot/sddm) uses this same file.
Item {
    id: root

    property string picture: ""
    property string order: ""
    property string mark: ""
    property string markFont: "Noto Serif CJK JP"
    property color brush
    property color markInk
    property bool still: false        // already painted (the entry)
    property real sm: still ? 1 : 0   // 0 empty, 1 painted

    readonly property bool personal: picture !== "" && order !== "" && pic.status !== Image.Error && ord.status !== Image.Error
    readonly property bool loaded: personal ? pic.status === Image.Ready && ord.status === Image.Ready : true
    readonly property bool shaderOk: personal ? smile.status !== ShaderEffect.Error : seal.status !== ShaderEffect.Error

    // A wrong password wipes the last strokes; they are painted again.
    function repaint(from) { if (still) return; painter.stop(); sm = from; painter.from = from; painter.start() }
    onLoadedChanged: if (loaded) repaint(0)
    Component.onCompleted: if (loaded) repaint(0)

    NumberAnimation {
        id: painter
        target: root; property: "sm"; to: 1
        // rule-exception: R7 the picture is painted once over 2.5 s; nothing waits for it
        duration: 2500 * (1 - from)
    }

    Item {
        x: root.width * 0.33 - width / 2
        y: root.height * 0.515 - height / 2
        width: height * 0.8
        height: root.height * 0.86

        Image { id: pic; anchors.fill: parent; source: root.picture; asynchronous: !root.still; mipmap: true; visible: root.personal && !root.shaderOk }
        Image { id: ord; source: root.order; asynchronous: !root.still; visible: false }
        ShaderEffect {
            id: smile
            anchors.fill: parent
            visible: root.personal && root.loaded
            property variant picture: pic
            property variant order: ord
            property real sm: root.sm
            fragmentShader: "shaders/smile.frag.qsb"
        }

        Text {
            id: markText
            width: 400; height: 400
            horizontalAlignment: Text.AlignHCenter; verticalAlignment: Text.AlignVCenter
            text: root.mark
            font.family: root.markFont; font.pixelSize: 340; font.weight: Font.Black
        }
        ShaderEffectSource { id: markTexture; sourceItem: markText; hideSource: true; visible: false }
        ShaderEffect {
            id: seal
            anchors.centerIn: parent
            width: parent.width * 1.08
            height: width
            visible: !root.personal
            property variant mark: markTexture
            property real sm: root.sm
            property color brush: root.brush
            property color markInk: root.markInk
            fragmentShader: "shaders/seal.frag.qsb"
        }
        Rectangle {   // no shaders at all: a plain ring
            anchors.centerIn: parent
            visible: !root.personal && !root.shaderOk
            width: parent.width * 0.8; height: width; radius: width / 2
            color: "transparent"
            border { color: root.brush; width: 6 }
        }
    }
}
