#version 440
#extension GL_GOOGLE_include_directive : require
// The lock picture made ready once: R paint, G when it is painted, B the paint blurred (its thickness).
#include "night.glsl"
layout(binding = 1) uniform sampler2D picture;
layout(binding = 2) uniform sampler2D order;
void main() {
    vec2 q = qt_TexCoord0, px = vec2(1. / 1024., 1. / 1280.);
    float edge = step(.005, min(min(q.x, 1. - q.x), min(q.y, 1. - q.y)));
    float r = textureLod(picture, q, 0.).r, b = 0., n = 0.;
    for (int y = -5; y <= 5; y++) for (int x = -5; x <= 5; x++) {
        float w = exp(-float(x * x + y * y) * .058); n += w; b += w * textureLod(picture, q + vec2(x, y) * px * 3.8, 1.).r;
    }
    o = vec4(step(.055, r) * min(1., r * 1.12) * edge, textureLod(order, q, 0.).r, b / n * edge, 1.);
}
