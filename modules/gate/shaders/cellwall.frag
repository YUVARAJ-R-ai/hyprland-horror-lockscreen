#version 440
#extension GL_GOOGLE_include_directive : require
// The cell's wall, drawn once: R faces, G plaster, B grain, A scratches.
#include "night.glsl"
layout(binding = 1) uniform sampler2D tex;
float smile(vec2 q,float s,float r){q=mat2(cos(r),-sin(r),sin(r),cos(r))*q/s;q.x/=.8;q+=vec2(.476,.515);
  if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return textureLod(tex,q,s<.2?2.2:s<.4?1.2:0.).r;}
float crowd(vec2 p,float g,float sd){vec2 c=floor(p/g);float m=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=c+vec2(x,y);
    float a=h1(k+sd),b=h1(k*1.7+sd+9.),z=h1(k*2.3+sd+4.);if(z<.34)continue;
    vec2 ce=(k+.5+vec2(a-.5,b-.5)*.8)*g;m=max(m,smile(p-ce,g*(.7+.8*a),(b-.5)*1.5)*(.35+.65*z));}return m;}
float scratches(vec2 p){float m=0.;for(int i=0;i<9;i++){float k=float(i);vec2 o_=vec2(h1(vec2(k,1.))-.5,h1(vec2(k,2.))-.5)*vec2(1.7,.95);
    float a=(h1(vec2(k,5.))-.5)*.5;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p-o_);q.x+=ns(vec2(q.y*30.,k*8.))*.006;
    float c=abs(fract(q.x*46.)-.5)/46.;float in_=step(0.,q.x)*step(q.x,.087)*smoothstep(.034,.030,abs(q.y+.004*sin(floor(q.x*46.)*7.)));
    m=max(m,in_*smoothstep(.0016,.0004,c));
    float d=abs(q.y+q.x*.5-.022);m=max(m,step(-.008,q.x)*step(q.x,.095)*smoothstep(.0016,.0004,d));}return m;}
void main(){vec2 p=(FC-.5*res)/res.y;p.y=-p.y;
  float w=fbm(p*3.1+7.),w2=fbm(p*17.),cr=smoothstep(.018,.0,abs(fbm(p*2.2+30.)-.5));
  float many=max(crowd(p,.17,1.),max(crowd(p+.31,.30,5.),crowd(p-.13,.10,8.)*.7));
  o=vec4(smoothstep(.12,.55,many),(.30+.55*w+.25*w2)*(1.-.45*cr),w2,scratches(p));}
