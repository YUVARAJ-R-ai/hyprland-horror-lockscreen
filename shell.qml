//@ pragma UseQApplication
import QtQuick
import Quickshell
import "modules/gate"

// The lock screen on its own. In OS Rise the same modules/gate gets the real core/ and services/ instead of the stand-ins here.
ShellRoot { NightGate {} }
