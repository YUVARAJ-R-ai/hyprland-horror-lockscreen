pragma Singleton
import Quickshell

Singleton {
    property bool locked: false
    signal request(string target, string action, var arg)
}
