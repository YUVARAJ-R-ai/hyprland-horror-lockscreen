//@ pragma UseQApplication
import QtQuick
import Quickshell
import "modules/gate"

// The lock screen on its own. In Enma the same modules/gate gets the real core/ and services/ instead of the stand-ins here.
ShellRoot { NightGate {} }
