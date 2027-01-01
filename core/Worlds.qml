pragma Singleton
import Quickshell

// OS Rise has themes with pictures. Alone there are none, so the three designs that need a picture of the owner's stay out.
Singleton {
    readonly property var worlds: ({})
    readonly property var world: ({ transition: "", personal: false })
    readonly property string dir: ""
    readonly property string shown: ""
    function url(part) { return "" }
}
