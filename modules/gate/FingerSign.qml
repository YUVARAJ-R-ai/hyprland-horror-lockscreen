import QtQuick
import QtQuick.Shapes
import qs.core

// The fingerprint beside the password: bright while the sensor listens, red and a jump for a wrong finger, faint when it
// can't be used (no finger saved, no sensor).
Shape {
    id: root

    property string state_: ""        // ready | wrong | none
    property real size: 32
    readonly property color ink: state_ === "wrong" ? Qt.tint(Theme.base.you, Qt.alpha(Theme.base.hotFg, 0.25)) : Theme.base.paper

    width: size; height: size
    opacity: state_ === "none" ? 0.3 : 0.9
    Behavior on opacity { NumberAnimation { duration: Theme.motion.fade } }
    preferredRendererType: Shape.CurveRenderer
    Accessible.role: Accessible.Graphic
    Accessible.name: state_ === "ready" ? "The fingerprint sensor is listening" : state_ === "wrong" ? "Finger not recognised" : "Fingerprint not set up"
    onState_Changed: if (state_ === "wrong") jump.restart()
    SequentialAnimation {
        id: jump
        NumberAnimation { target: root; property: "scale"; to: 1.3; duration: Theme.motion.fade }
        NumberAnimation { target: root; property: "scale"; to: 1; duration: Theme.motion.fade }
    }

    component Ridge: ShapePath {
        strokeColor: root.ink; strokeWidth: root.size / 15; fillColor: "transparent"; capStyle: ShapePath.RoundCap
        scale: Qt.size(root.size / 24, root.size / 24)
    }
    Ridge { PathSvg { path: "M12 11v3c0 2.5-.5 4.6-1.4 6.5" } }
    Ridge { PathSvg { path: "M8.3 18.6c.8-1.6 1.2-3.2 1.2-5V11a2.5 2.5 0 0 1 5 0v2.6c0 2.2-.3 4.3-1 6.4" } }
    Ridge { PathSvg { path: "M5.4 16.4c.7-1.5 1.1-3 1.1-4.8V11a5.5 5.5 0 0 1 11 0v2.3c0 1.7-.15 3.3-.5 5" } }
    Ridge { PathSvg { path: "M3.7 12.6c.15-.5.2-1 .2-1.6a8.1 8.1 0 0 1 14.4-5.1M20 10c.1.3.1.6.1 1v2.2c0 .9 0 1.7-.1 2.5" } }
}
