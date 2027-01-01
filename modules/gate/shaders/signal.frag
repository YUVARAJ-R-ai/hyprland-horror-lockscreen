#version 440
#extension GL_GOOGLE_include_directive : require
// The signal: the lock picture as dust in space, three sheets of grains deep. Typing pulls it together.
#include "night.glsl"
layout(binding = 1) uniform sampler2D tex;
float ay, ax, cam;
// Where the line of sight through p meets the sheet at depth z of the turned picture.
vec2 plane(vec2 p, float z) {
    vec3 d = vec3(p / 2.95 * 2., -1.), c = vec3(0., 0., cam);
    d.yz = d.yz * mat2(cos(ax), -sin(ax), sin(ax), cos(ax)); c.yz = c.yz * mat2(cos(ax), -sin(ax), sin(ax), cos(ax));
    d.xz = d.xz * mat2(cos(ay), -sin(ay), sin(ay), cos(ay)); c.xz = c.xz * mat2(cos(ay), -sin(ay), sin(ay), cos(ay));
    float k = (z - c.z) / d.z; return k < 0. ? vec2(9.) : (c + d * k).xy;
}
vec2 back(vec2 f, float n) {                       // from a grain's place to its spot in the picture
    float band = floor(f.y * 22. + 3.), gt = floor(t * 7.);
    f.x -= step(.955 - .35 * wrong, h1(vec2(band, gt))) * (h1(vec2(band, gt + 5.)) - .5) * (.05 + .22 * wrong);
    float loose = .030 * (1. - .6 * min(len / 8., 1.)) + wrong * .13;
    f -= (vec2(ns(f * 5. + t * .23 + n), ns(f.yx * 5. - t * .19 + 9. + n)) - .5) * loose;
    vec2 q = vec2(f.x / .8 + .476, .505 - f.y); float d = q.x - .468;
    float near_ = smoothstep(.52, .57, q.y) * smoothstep(.80, .72, q.y) * smoothstep(.17, .145, abs(d));
    q.y += near_ * (min(len, 14.) * .05 + key * .4) * (d * d * 3. - .012);
    if (wrong > .01 && abs(d) < .15) {             // the mouth opens: its two lips part, the inside stays empty
        float gap = wrong * .125 * sqrt(max(0., 1. - pow(d / .15, 2.))), y = q.y - (.618 + wrong * .05);
        if (abs(y) < gap) return vec2(-9.);
        if (abs(y) < gap + .06) q.y = .618 + sign(y) * (abs(y) - gap);
        else if (y > 0. && y < gap + .12) q.y = .70 + (y - gap - .06);
    }
    return q;
}
void main() {
    vec2 p = (FC - .5 * res) / res.y; p.x -= .17 * (1. - open);
    ay = mouse.x * .42 + .16 * sin(t * .17) - .10; ax = -(mouse.y * .24 + .05 * sin(t * .13)); cam = 1.72 - .62 * wrong - .16 * dread - 1.62 * open;
    vec3 col = vec3(0.); float scan = fract(t * .11) * 1.6 - .8, appear = sm * 1.12;
    for (int s = 0; s < 3; s++) {
        float z = float(s - 1) * .055, cells = 400. - 40. * float(s); vec2 f = plane(p, z);
        if (abs(f.x) > .62 || abs(f.y) > .72) continue;
        vec2 g = f * cells, i0 = floor(g - .5); float px = cells * cam * .68 / res.y;    // one pixel, in cells
        for (int k = 0; k < 4; k++) {
            vec2 c = i0 + vec2(k & 1, k >> 1); float r = h1(c + z * 90.), r2 = h1(c * 1.3 + 7. + z * 50.);
            vec2 at = c + .5 + (vec2(h1(c + 3.), h1(c + 8.)) - .5) * .8, q = back(at / cells, r * .6);
            if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) continue;
            vec3 m = textureLod(tex, q, 1.).rgb;
            float on = max(step(r, m.r * 1.5 - .12), step(r, .16 * m.b)) * smoothstep(m.g, m.g + .12, appear);
            if (on < .01) continue;
            float size = max(.34 + .30 * r2, px * .75), a = smoothstep(size, size * .35, length(g - at)) * (.5 + .5 * r2);
            vec3 cc = mix(vec3(.62, .010, .03), vec3(1., .16, .14), r2 * r2) + exp(-pow((at.y / cells - scan) * 26., 2.)) * vec3(.9, .65, .6) * .9;
            if (r2 > .965) cc = vec3(1.5, 1.35, 1.29);
            col += cc * a * on * 1.15;
        }
    }
    for (int s = 0; s < 2; s++) {                  // grains that run down, and dust in the room
        vec2 f = plane(p, s == 0 ? .10 : -.35), c = f * (s == 0 ? vec2(120., 46.) : vec2(26.)) + vec2(0., s == 0 ? t * 1.7 : t * .05), i = floor(c), w = fract(c) - .5;
        float r = h1(i + float(s) * 31.), r2 = h1(i + 5.); vec2 at = (vec2(h1(i + 2.), h1(i + 4.)) - .5) * .7;
        vec2 cell = s == 0 ? vec2(120., 46.) : vec2(26.); float dd = length((w - at) / cell) * res.y / 1000. * 1000.;
        float src = s == 0 ? textureLod(tex, vec2(f.x / .8 + .476, .505 - f.y - .10 * r2), 4.).b * step(.62, r) * sm : step(.80, r) * .5;
        col += mix(vec3(.30, .38, .52), vec3(.75, .05, .05), s == 0 ? 1. : step(.6, r2)) * smoothstep(1.7, .3, dd) * src;
    }
    float veil = 1. - smoothstep(.34, 1., open);
    o = vec4(col * (1. - smoothstep(.7, 1., open)), solid * veil);
}
