import QtQuick
import QtTest
import "../modules/gate/gate.js" as G

TestCase {
    name: "gate"
    function test_unlock_near_needs_everything() {
        verify(!G.canUnlockNear({}, true, true))                                   // off by default
        verify(!G.canUnlockNear({ unlockNear: true }, true, false))               // no password since boot
        verify(!G.canUnlockNear({ unlockNear: true }, false, true))               // phone not near
        verify(G.canUnlockNear({ unlockNear: true }, true, true))
    }
    function test_lock_when_away() {
        verify(G.shouldLockAway({ lockWhenAway: true }, true, false))
        verify(!G.shouldLockAway({ lockWhenAway: true }, true, true))             // already locked
        verify(!G.shouldLockAway({ lockWhenAway: false }, true, false))
        verify(!G.shouldLockAway({}, false, false))
    }
    function test_kanji_of_day() {
        const a = G.kanjiOfDay(new Date(2026, 0, 1)), b = G.kanjiOfDay(new Date(2026, 0, 2)), a2 = G.kanjiOfDay(new Date(2026, 0, 1, 23))
        verify(a.k.length === 1 && a.reading.length > 0 && a.meaning.length > 0)
        verify(a.k !== b.k)
        compare(a, a2)
        verify(G.DAILY.length >= 30)
    }
    function test_entry_and_marks() {
        compare(G.entryKind("assemble"), 0)
        compare(G.entryKind("wave"), 5)
        compare(G.entryKind("something new"), 6)   // unknown: the ink wash
        compare(G.mark("sekiro"), "狼")
        compare(G.mark("unknown"), "門")
    }
    function test_hyprland_answers() {
        verify(G.capsOn('{"keyboards":[{"capsLock":false},{"capsLock":true}]}'))
        verify(!G.capsOn('{"keyboards":[{"capsLock":false}]}'))
        verify(!G.capsOn("unknown request"))
        verify(G.isLocked('{"locked": true}'))
        verify(!G.isLocked('{"locked": false}'))
        verify(!G.isLocked("unknown request"))
    }

    function test_scenes_go_round_and_need_the_picture() {
        compare(G.nextScene("thing", 1, true), "stare")
        compare(G.nextScene("stare", -1, true), "thing")
        compare(G.nextScene("stare", 1, false), "horizon")     // no picture: stare counts as the eye
        compare(G.nextScene("eye", -1, false), "thing")
        compare(G.usable("nonsense", true), "eye")
    }
    function test_scare_gets_worse_and_ends() {
        compare(G.scare(0, 1).black, 1)
        compare(G.scare(449, 3).wrong, 0)
        compare(G.scare(600, 1).wrong, 1)
        verify(G.scare(1500, 3).close > G.scare(700, 1).close)
        for (let fails = 1; fails < 9; fails++) {
            let flashes = 0, dark = false, end = 0
            for (let ms = 0; ms < 5000; ms += 5) { const s = G.scare(ms, fails); if (dark && !s.black) flashes++; dark = s.black === 1; if (!s.done) end = ms }
            compare(flashes, Math.min(3, fails))
            verify(end < 3500, "ends after " + end)
        }
        verify(G.scare(-1, 1).done)
    }
}
