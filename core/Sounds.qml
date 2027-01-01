pragma Singleton
import Quickshell

Singleton {
    function always(name, volume) { Quickshell.execDetached(["pw-play", "--volume", String(volume), Quickshell.shellDir + "/assets/sounds/" + name + ".wav"]) }
}
