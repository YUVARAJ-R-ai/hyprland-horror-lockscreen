#version 440
#extension GL_GOOGLE_include_directive : require
// The lock picture leaves in the world's own way. Where it is gone the output is clear: the real desktop shows.
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf { mat4 qt_Matrix; float qt_Opacity; float p; vec2 size; float kind; };
layout(binding = 1) uniform sampler2D source;
#include "noise.glsl"
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float eo(float x) { x = clamp(x, 0., 1.); return 1. - pow(1. - x, 4.); }
vec4 old(vec2 u) { return vec4(texture(source, vec2(u.x, 1. - u.y)).rgb, 1.); }
vec4 add(vec4 a, vec3 light) { return vec4(a.rgb + light, max(a.a, max(light.r, max(light.g, light.b)))); }   // glow over the desktop
vec4 paint(vec4 a, vec3 c, float k) { return mix(a, vec4(c, 1.), clamp(k, 0., 1.)); }
void main() {
    vec2 u = vec2(qt_TexCoord0.x, 1. - qt_TexCoord0.y);
    float as = size.x / size.y;
    vec2 q = (u - .5) * vec2(as, 1.);
    int K = int(kind + .5);
    vec4 c = vec4(0.);
    if (p <= 0.) c = old(u);
    else if (p >= 1.) c = vec4(0.);
    else if (K == 0) {          // plates of the picture turn away
        vec2 g = rot(.42) * q, s = vec2(.62, .27);
        float row = floor(g.y / s.y);
        g.x += row * .23;
        vec2 id = vec2(floor(g.x / s.x), row), l = vec2(fract(g.x / s.x), fract(g.y / s.y)) - .5, cc = (id + .5) * s;
        cc.x -= row * .23;
        cc = rot(-.42) * cc;
        float dl = length(cc - vec2(0, -.46)) * .42 + h1(id) * .10, t = clamp((p - dl * .72) / .34, 0., 1.), e = eo(t);
        float hx = max(abs(l.x) / max(cos((1. - e) * 1.5708), .001), abs(l.y));
        c = old(u);
        c.rgb *= 1. - .55 * smoothstep(0., .35, t);
        if (t > 0. && hx < .5) {
            float left = 1. - smoothstep(.75, 1., t);
            c = paint(vec4(0.), vec3(1., .72, .34), smoothstep(.488, .5, hx) * left);
            c = add(c, vec3(1., .86, .66) * .5 * (1. - e) * smoothstep(.3, .0, abs(l.x + l.y)));
        }
    } else if (K == 1) {        // three cuts, a held breath, the picture falls apart
        vec2 qq = q + vec2(sin(p * 310.), cos(p * 270.)) * .0045 * smoothstep(.10, .13, p) * (1. - smoothstep(.13, .34, p));
        vec3 L0 = vec3(normalize(vec2(-.42, 1.)), .13), L1 = vec3(normalize(vec2(.62, 1.)), -.20), L2 = vec3(normalize(vec2(-1., .24)), -.17);
        float fall = clamp((p - .34) / .56, 0., 1.), fl = fall * fall;
        for (int b = 0; b < 8; b++) {
            vec3 sg = vec3((b & 1) > 0 ? 1. : -1., (b & 2) > 0 ? 1. : -1., (b & 4) > 0 ? 1. : -1.);
            vec2 dir = normalize(L0.xy * sg.x * 1.2 + L1.xy * sg.y + L2.xy * sg.z * 1.1 + .001);
            float hr = h1(vec2(float(b), 4.));
            vec2 cc = dir * .26, mv = dir * (fl * (.75 + .5 * hr)) + vec2(0., -fl * fl * .75);
            mv += L0.xy * sg.x * .0045 * step(.13, p) + L1.xy * sg.y * .0045 * step(.185, p) + L2.xy * sg.z * .0045 * step(.24, p);
            vec2 z = rot((hr - .5) * 2.6 * fl) * (qq - mv - cc) / (1. - .18 * fl) + cc;
            vec3 aa = vec3(dot(z, vec2(L0.y, -L0.x)), dot(z, vec2(L1.y, -L1.x)), dot(z, vec2(L2.y, -L2.x)));
            vec3 dd = (vec3(dot(z, L0.xy) - L0.z, dot(z, L1.xy) - L1.z, dot(z, L2.xy) - L2.z) + vec3(.16, -.13, .12) * aa * aa) * sg;
            float mn = min(dd.x, min(dd.y, dd.z));
            vec2 bz = abs(z) - vec2(as, 1.) * .5;
            if (mn > 0. && fall < 1. && max(bz.x, bz.y) <= .0) {
                c = old(z / vec2(as, 1.) + .5);
                c.rgb = mix(c.rgb, vec3(.62, .03, .03), smoothstep(.0065, .0015, mn) * step(.13, p) * smoothstep(.26, .36, p));
                c.rgb *= 1. - .35 * fall;
                c *= 1. - smoothstep(.85, 1., fall);
            }
        }
        for (int k = 0; k < 3; k++) {
            vec3 Lk = k == 0 ? L0 : k == 1 ? L1 : L2;
            float t0 = .105 + .055 * float(k), t = (p - t0) / .028;
            float a = dot(q, vec2(Lk.y, -Lk.x)) * (k == 1 ? -1. : 1.), d = dot(q, Lk.xy) - Lk.z + (k == 0 ? .16 : k == 1 ? -.13 : .12) * a * a;
            float hd = -1.15 + 2.5 * clamp(t, 0., 1.), fd = 1. - smoothstep(t0 + .028, t0 + .13, p);
            float wd = .0085 * fd * (1. - pow(abs(a) / 1.15, 2.)), on = step(0., t) * step(a, hd);
            c = paint(c, vec3(1., .99, .96), on * smoothstep(wd + .0012, wd * .45, abs(d)) * step(.0004, wd));
            c = add(c, vec3(1., .93, .86) * .45 * on * fd * exp(-abs(d) * 46.));
        }
    } else if (K == 2) {        // fire eats the picture
        float n = fbm(q * 4.5) * .62 + fbm(q * 19.) * .16, f = n + length(q - vec2(0, -.42)) * .50 - p * 1.62 + .02;
        if (f > 0.) {
            c = old(u);
            c.rgb = c.rgb * (smoothstep(.0, .085, f) * .9 + .1) + vec3(1., .30, .05) * 2. * exp(-f * 85.) + vec3(1., .75, .35) * 1.4 * exp(-f * 260.);
        } else c = add(c, vec3(1., .34, .08) * .55 * exp(f * 34.));
        vec2 sp = q * 34. + vec2(sin(q.y * 9.) * .6, -p * 26.);
        c = add(c, vec3(1., .5, .15) * 1.6 * step(.965, h1(floor(sp))) * smoothstep(.16, .0, length(fract(sp) - .5)) * exp(-abs(f + .10) * 9.));
        c *= 1. - smoothstep(.92, 1., p);
    } else if (K == 3) {        // a gold hand sweeps the picture away and leaves its drawing for a moment
        vec2 z = q - vec2(-.05, .06);
        float od = fract(atan(z.x, z.y) / 6.2832 + .02) * .80 + (fbm(q * 9.) - .47) * .10, d = p * 1.22 - .08 - od;
        c = old(u) * (1. - smoothstep(-.03, .02, d));
        float line = smoothstep(.025, .0, abs(fract((length(z) + .01 * fbm(q * 7.)) * 9.) - .5) * .11) + smoothstep(1., .0, abs(fract(od * 24.) - .5) * length(z) * 90.);
        c = paint(c, vec3(.88, .64, .16), clamp(line, 0., 1.) * step(0., d) * exp(-d * 10.));
        c = add(c, vec3(1., .75, .25) * .8 * exp(-abs(d) * 55.) * step(.02, length(z)));
        c *= 1. - smoothstep(.94, 1., p);
    } else if (K == 4) {        // a web shoots across, then the picture tears out cell by cell
        vec2 z = q - vec2(.12, .02);
        float n = 15., an = atan(z.y, z.x) / 6.2832 * n + .3 * sin(floor(length(z) * 3.)), ci = floor(an), cf = fract(an), r = length(z);
        float sag = r * (1. + .13 * sin(cf * 3.1416)), rg = log2(sag * 9. + 1.) * 2.1, ri = floor(rg), rf = fract(rg);
        float ex = eo(p / .42) * 1.25, px = 1. / size.y, ds = min(cf, 1. - cf) * 6.2832 / n * r, dr = min(rf, 1. - rf) * (sag * 9. + 1.) / (9. * 1.45 * 2.1);
        float st = max(smoothstep(2.2 * px, .6 * px, ds), smoothstep(1.8 * px, .5 * px, dr) * smoothstep(.10, .30, p)) * step(r, ex);
        float dl = .34 + h1(vec2(mod(ci, n), ri)) * .30 + r * .14, t2 = clamp((p - dl) / .16, 0., 1.);
        bool gone = (min(cf, 1. - cf) * 2. < t2 * 1.02) || (min(rf, 1. - rf) * 2. < t2 * 1.02);
        if (!gone) { c = old(u); c.rgb *= 1. - .5 * t2; }
        c = paint(c, vec3(1.), st * (1. - smoothstep(.80, 1., p)) * .95);
    } else if (K == 5) {        // a wave rolls through
        float cu = q.y * 2.2, fr = (p * 1.62 - .16) * as * 1.12 - as * .5, x = q.x + .10 * sin(cu * 2. + p * 5.) + .12 * q.y * q.y;
        float cl = fbm(vec2(q.y * 9., p * 3. + x * 5.)) - .47, d = fr - x + cl * .10;
        if (d < 0.) c = old(u);
        else {
            float t = d / .34, bd = sin(d * 62. + q.y * 7. + cl * 9.), ed = t - 1. + cl * .55;
            vec3 dp = mix(vec3(.93, .95, .93), vec3(.05, .20, .36), smoothstep(.10, .17, t + cl * .18));
            dp = mix(dp, vec3(.22, .50, .66), smoothstep(.45, .75, bd) * step(.2, t));
            dp = mix(dp, vec3(.95), smoothstep(.88, .97, bd) * step(.3, t) * step(.45, vn(q * 30.)));
            c = ed > 0. ? vec4(0.) : vec4(dp, 1.);
            c = paint(c, vec3(.96), smoothstep(.05, .0, abs(ed)));
        }
        c = paint(c, vec3(.96), step(.86, h1(floor(q * 60.))) * smoothstep(.42, .2, length(fract(q * 60.) - .5)) * smoothstep(-.10, 0., d) * step(d, 0.));
    } else {                    // the ink runs and dries out of the paper
        float n = fbm(q * 3.4) * .72 + fbm(q * 15.) * .22, f = n + .22 * length(q) - p * 1.30 + .10;
        c = old(u) * smoothstep(-.10, .02, f);
        c.rgb *= 1. - .6 * exp(-abs(f) * 22.);
    }
    fragColor = c * qt_Opacity;
}
