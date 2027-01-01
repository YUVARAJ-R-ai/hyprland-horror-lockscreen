// Shared by the seven lock designs. FC is the pixel, counted from the bottom left like gl_FragCoord.
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 o;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix; float qt_Opacity;
    float t, key, len, wrong, open, sm, pup;   // seconds; a letter just typed; letters; wrong 0-1; unlocking 0-1; appearing 0-1; the pupil
    float dread, solid;                        // wrong passwords so far 0-1; 1 = nothing may show through (over the desktop)
    vec2 res, mouse, gaze;
};
#define FC (vec2(qt_TexCoord0.x, 1. - qt_TexCoord0.y) * res)
float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * ns(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
mat2 rot(float a) { return mat2(cos(a), -sin(a), sin(a), cos(a)); }
