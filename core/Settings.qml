pragma Singleton
import QtQuick
import Quickshell
import Quickshell.Io

// The defaults come from modules/gate/module.json; what you change is kept in ~/.config/hyprland-horror-lockscreen/settings.json,
// for example {"design": "eye", "scareSound": false}.
Singleton {
    id: root
    readonly property string dir: (Quickshell.env("XDG_CONFIG_HOME") || Quickshell.env("HOME") + "/.config") + "/hyprland-horror-lockscreen"
    property var own: ({})
    readonly property var options: {
        const o = {}, d = JSON.parse(manifest.text()).options
        for (const k in d) o[k] = d[k].default
        return Object.assign(o, own)
    }
    function module(id) { return { enabled: true, variant: "", options: id === "gate" ? options : {} } }
    function put(id, key, value) {
        own = Object.assign({}, own, { [key]: value })
        file.setText(JSON.stringify(own, null, 1) + "\n")
        return true
    }
    FileView { id: manifest; path: Quickshell.shellDir + "/modules/gate/module.json"; blockLoading: true }
    FileView {
        id: file
        path: root.dir + "/settings.json"
        blockLoading: true
        atomicWrites: true
        printErrors: false
        onLoaded: try { root.own = JSON.parse(text()) } catch (e) { console.warn("settings.json is not valid JSON, using the defaults: " + e.message) }
    }
    Process { running: true; command: ["mkdir", "-p", root.dir] }
}
