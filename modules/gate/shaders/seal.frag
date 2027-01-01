#version 440
#extension GL_GOOGLE_include_directive : require
// The fallback for everyone without the personal picture: one brush circle, then the world's mark.
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf { mat4 qt_Matrix; float qt_Opacity; float sm; vec4 brush; vec4 markInk; };
layout(binding = 1) uniform sampler2D mark;
#include "noise.glsl"
void main() {
    vec2 p = (qt_TexCoord0 - .5) * vec2(1., -1.);
    float r = length(p);
    float s = fract(atan(p.x, p.y) / 6.28318 + .40);          // along the stroke, clockwise from lower left
    float t = s / .94;
    // The circle opens a little: it ends inside of where it began.
    float mid = .372 + .010 * sin(s * 9.) - .026 * s;
    float wide = mix(.050, .021, smoothstep(0., .9, t)) * (.88 + .24 * vn(vec2(s * 11., 3.))) * smoothstep(-.012, .035, t);
    float d = (r - mid) / wide;
    float hair = vn(vec2(d * 7., s * 9.)) * .55 + vn(vec2(d * 23., s * 26.)) * .45;   // bristles
    float dry = smoothstep(.12, 1., t);
    float rag = (fbm(vec2(s * 60., d > 0. ? 1. : 9.)) - .47) * .22 + (vn(vec2(s * 430., d * 2.)) - .5) * .10;
    float ring = smoothstep(1., .80, abs(d) + rag) * smoothstep(dry * .74 - .10, dry * .74 + .14, hair + .20 * (1. - dry));
    ring *= smoothstep(1., .985 - .10 * hair, t);
    float head = sm / .70;                                       // the brush reaches here
    float got = smoothstep(0., .025, head * 1.03 - t - .02 * hair);
    float wet = exp(-max(head - t, 0.) * 14.) * step(head, 1.4);
    vec3 c = brush.rgb * (.70 + .34 * hair) * (1. + .30 * wet);
    float a = ring * got;
    // Drops thrown where the brush first lands.
    for (int i = 0; i < 9; i++) {
        float f = float(i), an = 3.60 + 1.3 * h1(vec2(f, 2.));
        vec2 z = vec2(sin(an), cos(an)) * (.36 + .12 * (h1(vec2(f, 5.)) - .25));
        a = max(a, .85 * smoothstep(.0016, -.0008, length(p - z) - .0012 - .0055 * pow(h1(vec2(f, 8.)), 3.)) * step(.02 + .01 * f, sm));
    }
    vec2 m = p / .40 * vec2(1., -1.) + .5;                      // the mark, in the middle
    if (m.x > 0. && m.x < 1. && m.y > 0. && m.y < 1.) {
        float g = texture(mark, m + (vec2(fbm(m * 26.), fbm(m * 26. + 9.)) - .47) * .012).a;
        g *= smoothstep(.10, .34, fbm(m * vec2(13., 30.)) + .10);
        float on = 1. - smoothstep(-.10, .0, m.y * .75 + m.x * .25 + (fbm(m * 9.) - .47) * .2 - clamp((sm - .66) / .34, 0., 1.) * 1.25);
        g *= on;
        c = mix(c, markInk.rgb * (.82 + .35 * fbm(m * 17.)), g);
        a = max(a, g);
    }
    fragColor = vec4(c * a, a) * qt_Opacity;
}
