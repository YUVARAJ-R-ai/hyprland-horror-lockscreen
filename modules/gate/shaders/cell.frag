#version 440
#extension GL_GOOGLE_include_directive : require
// The cell: a black room and one lamp in your hand. What it finds was always there. Only the red one is not on the wall.
#include "night.glsl"
layout(binding = 1) uniform sampler2D tex;
layout(binding = 2) uniform sampler2D wal;
void main(){vec2 p=(FC-.5*res)/res.y;p.y=-p.y;
  vec2 b=mouse*vec2(.5*res.x/res.y,.5);
  float dark=smoothstep(.0,.25,wrong)*step(.62,wrong);                 // the lamp fails for a moment
  float lamp=(1.-dark)*(.94+.06*ns(vec2(t*7.,1.)));
  float R=.27+.012*sin(t*.7);float d=length((p-b)*vec2(1.,1.06));
  float pool=smoothstep(R*1.5,R*.15,d)*lamp;float core=smoothstep(R,R*.55,d)*lamp;
  pool=max(pool,open);
  vec2 uv=qt_TexCoord0;vec4 W=texture(wal,uv);float w2=W.b,wall=W.g;
  vec2 lt=(b-p);vec2 lo=normalize(lt+1e-4)*.004*res.y/res;float bump=texture(wal,uv+lo).b-w2;
  vec3 col=vec3(.075,.070,.22)*wall*(pool*1.5+bump*pool*5.);
  float res1=W.r,sc=W.a;
  float glow=pool*(.45+.75*w2);
  col+=vec3(.12,.62,.98)*res1*glow*.95+vec3(.65,.95,1.)*pow(res1,3.)*core*.35;
  col+=vec3(.55,.62,.85)*sc*pool*.55;
  col+=vec3(.95,.035,.03)*(res1*(.35+.65*w2)+sc*.4)*wrong*(.75+.25*sin(t*31.));       // wrong: they all see you
  // the big one is not residue. It moves closer each time you are wrong.
  float s=.78+.16*dread+min(len,14.)*.012+wrong*1.25;vec2 at=vec2(-.30,.015)*(1.-smoothstep(0.,.7,wrong));
  vec2 q=p-at;q.x+=.0025*sin(p.y*40.+t*1.3)*(1.+key*3.);
  vec2 u=q/s;u.x/=.8;u+=vec2(.476,.515);vec4 c=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?vec4(0):texture(tex,u);
  float on=smoothstep(sm+.02,sm-.05,c.g);float m=smoothstep(.10,.5,c.r)*on;
  float seen=.13+.22*dread+.05*sin(t*.5)+.95*pool+wrong*.9;
  col=mix(col,vec3(.62,.012,.03)*(.45+.75*c.r)*seen,m*.96);
  col+=vec3(.30,.0,.012)*c.b*on*(.10+.35*wrong)*(1.-m);
  float g=h1(FC+fract(t)*91.);col+=(g-.5)*.018;
  float hole=smoothstep(open*1.45,open*1.45-.10,d)*step(.001,open);
  o=vec4(col*(1.-hole),1.-hole);}
