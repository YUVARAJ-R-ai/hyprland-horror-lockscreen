import QtQuick
import qs.core
import "gate.js" as G

// The painting with this world's things filled in.
Painting {
    readonly property bool own: Worlds.world.personal === true
    picture: own ? "file://" + Worlds.dir + "/lock/john.jpg" : ""
    order: own ? "file://" + Worlds.dir + "/lock/john-order.png" : ""
    mark: G.mark(Worlds.shown)
    markFont: Theme.fontKanji
    brush: Theme.base.paper
    markInk: Theme.base.you
}
