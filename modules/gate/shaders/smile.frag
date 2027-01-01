#version 440
#extension GL_GOOGLE_include_directive : require
// The owner's lock picture, painted stroke by stroke: `order` says when each spot gets its paint.
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf { mat4 qt_Matrix; float qt_Opacity; float sm; };
layout(binding = 1) uniform sampler2D picture;
layout(binding = 2) uniform sampler2D order;
#include "noise.glsl"
void main() {
    vec2 q = qt_TexCoord0;
    float o = texture(order, q).r + (fbm(q * 30.) - .47) * .03;
    float v = 1. - smoothstep(sm * 1.05 - .03, sm * 1.05, o);
    vec3 c = texture(picture, q).rgb;
    c *= smoothstep(.07, .16, c.r - c.b * .5);
    c *= v * (1. + .8 * smoothstep(sm - .07, sm, o) * step(sm, .995));   // wet paint shines behind the brush
    fragColor = vec4(c, 1.) * qt_Opacity;
}
