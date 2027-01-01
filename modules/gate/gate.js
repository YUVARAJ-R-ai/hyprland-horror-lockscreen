.pragma library
// The Gate (spec 5.6, 8): unlock and lock rules, and the kanji of the day.

// Unlock because the phone is near: off by default, and only after one password unlock since boot.
function canUnlockNear(opts, phoneNear, passwordSinceBoot) {
    return !!(opts && opts.unlockNear === true && phoneNear && passwordSinceBoot);
}
// Lock when the phone leaves (the safe half): on by default when the phone link is set up.
function shouldLockAway(opts, phoneAway, locked) {
    return !!(opts && opts.lockWhenAway === true && phoneAway && !locked);
}

var DAILY = [
    { k: "道", reading: "michi · dō", meaning: "the way, path" },       { k: "忍", reading: "shinobu · nin", meaning: "endure, conceal" },
    { k: "刀", reading: "katana · tō", meaning: "sword" },              { k: "影", reading: "kage · ei", meaning: "shadow" },
    { k: "炎", reading: "honoo · en", meaning: "flame" },               { k: "風", reading: "kaze · fū", meaning: "wind" },
    { k: "山", reading: "yama · san", meaning: "mountain" },            { k: "川", reading: "kawa · sen", meaning: "river" },
    { k: "月", reading: "tsuki · getsu", meaning: "moon" },             { k: "星", reading: "hoshi · sei", meaning: "star" },
    { k: "心", reading: "kokoro · shin", meaning: "heart, mind" },       { k: "力", reading: "chikara · ryoku", meaning: "strength" },
    { k: "静", reading: "shizuka · sei", meaning: "quiet, still" },      { k: "鍛", reading: "kitaeru · tan", meaning: "forge, train" },
    { k: "学", reading: "manabu · gaku", meaning: "study" },            { k: "勝", reading: "katsu · shō", meaning: "victory" },
    { k: "龍", reading: "tatsu · ryū", meaning: "dragon" },             { k: "狼", reading: "ōkami · rō", meaning: "wolf" },
    { k: "鴉", reading: "karasu · a", meaning: "raven" },               { k: "冬", reading: "fuyu · tō", meaning: "winter" },
    { k: "雪", reading: "yuki · setsu", meaning: "snow" },              { k: "夜", reading: "yoru · ya", meaning: "night" },
    { k: "光", reading: "hikari · kō", meaning: "light" },              { k: "剣", reading: "tsurugi · ken", meaning: "blade" },
    { k: "誓", reading: "chikau · sei", meaning: "oath" },              { k: "城", reading: "shiro · jō", meaning: "castle" },
    { k: "王", reading: "ō", meaning: "king" },                         { k: "旗", reading: "hata · ki", meaning: "banner" },
    { k: "守", reading: "mamoru · shu", meaning: "protect, guard" },     { k: "闇", reading: "yami · an", meaning: "darkness" },
    { k: "志", reading: "kokorozashi · shi", meaning: "will, ambition" }, { k: "技", reading: "waza · gi", meaning: "skill, technique" },
    { k: "知", reading: "shiru · chi", meaning: "know, wisdom" },        { k: "勇", reading: "isamu · yū", meaning: "courage" }
];

function kanjiOfDay(date) {
    var start = new Date(date.getFullYear(), 0, 0), day = Math.floor((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000);
    return DAILY[(day + date.getFullYear() * 7) % DAILY.length];
}

// The world's sign in the middle of the ink circle, when the personal lock picture is not used.
var MARKS = { ink: "忍", ironman: "鋼", sekiro: "狼", thrones: "冬", loki: "謀", spiderman: "蛛", onepiece: "海" };
function mark(world) { return MARKS[world] || "門"; }

// How the lock picture leaves (order of the branches in shaders/entry.frag).
var ENTRIES = ["assemble", "cuts", "burn", "drawn", "web", "wave", "wash"];
function entryKind(transition) { var i = ENTRIES.indexOf(transition); return i < 0 ? 6 : i; }

// Caps Lock from `hyprctl -j devices`: true when any keyboard has it on.
function capsOn(json) {
    try { return JSON.parse(json).keyboards.some(function (k) { return k.capsLock === true; }); }
    catch (e) { return false; }
}
// `hyprctl -j locked` -> {"locked": true}. Anything else counts as not locked.
function isLocked(json) {
    try { return JSON.parse(json).locked === true; } catch (e) { return false; }
}

// The seven designs of the night look. `scale`: how finely it is drawn (soft pictures don't need every pixel).
var SCENES = [
    { id: "stare", name: "The stare", scale: 0.85, picture: true },   { id: "signal", name: "The signal", scale: 1, picture: true },
    { id: "cell", name: "The cell", scale: 1, picture: true },        { id: "eye", name: "The eye", scale: 0.7, picture: false },
    { id: "horizon", name: "The horizon", scale: 0.55, picture: false }, { id: "corridor", name: "The corridor", scale: 0.8, picture: false },
    { id: "thing", name: "The thing", scale: 0.65, picture: false }
];
function scene(id) { return SCENES.filter(function (s) { return s.id === id; })[0] || SCENES[3]; }
// Three of them need the owner's lock picture; without it they are left out.
function usable(id, havePicture) { var s = scene(id); return s.picture && !havePicture ? "eye" : s.id; }
function nextScene(id, step, havePicture) {
    var list = SCENES.filter(function (s) { return havePicture || !s.picture; }), n = list.length;
    var i = list.map(function (s) { return s.id; }).indexOf(usable(id, havePicture));
    return list[(i + step + n) % n].id;
}

// A wrong password, `ms` after it: dead black, then it hits. The second one in a row hits twice, the third and later three
// times, closer each time. Blows are 450 ms apart: never more than three flashes a second (that can trigger seizures).
var FIRST = 450, APART = 450;
function scare(ms, fails) {
    var hits = Math.max(1, Math.min(3, fails)), last = FIRST + (hits - 1) * APART, hold = 450 + hits * 150, fade = 700 + hits * 150;
    if (ms < 0 || ms >= last + hold + fade) return { wrong: 0, black: 0, close: 0, done: true };
    if (ms < FIRST) return { wrong: 0, black: 1, close: 0, done: false };
    var i = Math.min(hits - 1, Math.floor((ms - FIRST) / APART)), since = ms - FIRST - i * APART;
    var gap = i < hits - 1 && since > APART - 150;
    var out = Math.max(0, Math.min(1, (ms - last - hold) / fade)), left = 1 - out * out * (3 - 2 * out);
    return { wrong: gap ? 0 : Math.min(1, since / 60) * left, black: gap ? 1 : 0, close: (0.10 + 0.16 * i) * left, done: false };
}
