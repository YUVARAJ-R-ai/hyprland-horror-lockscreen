#version 440
#extension GL_GOOGLE_include_directive : require
// The stare: the lock picture as wet blood, far too close. Between the strokes it is see-through, so the time stands behind it.
#include "night.glsl"
layout(binding = 1) uniform sampler2D tex;
const vec2 MO=vec2(.468,.618);
vec4 face(vec2 f){                                  // f: 0..1 in the drawing, y down
  if(f.x<0.||f.y<0.||f.x>1.||f.y>1.)return vec4(0);
  vec4 c=texture(tex,f);float on=smoothstep(sm+.02,sm-.05,c.g);return vec4(c.r*on,c.g,c.b*on,on);}
vec2 grin(vec2 f){float d=f.x-MO.x,near=exp(-pow((f.y-MO.y)*(f.y>MO.y?13.:6.),2.))*smoothstep(.20,.135,abs(d));float w=.35*key+min(len,14.)*.045+wrong*2.6;
  float y1=f.y+near*w*(d*d*3.2-.018);f.y=min(y1,max(f.y,.675));f.x-=near*d*.10*w;return f;}
float drip(vec2 f,float x,float y0,float L,float w){
  float wob=(ns(vec2(f.y*9.,x*70.))-.5)*.006;float d=abs(f.x-x-wob);float y=f.y;
  float r=w*(.62+.38*smoothstep(y0+L-.05,y0+L,y));
  float b=max(0.,y-(y0+L));float q=length(vec2(d,b*.8));float in_=step(y0,y);
  return in_*sqrt(max(0.,1.-q*q/(r*r)));}
vec2 blood(vec2 f){vec2 g=grin(f);vec4 c=face(g);float ma=smoothstep(.12,.42,c.r),h=c.b*1.25*(.35+.65*ma)+c.r*.10;
  float n=min(len,16.),d_;
  for(int i=0;i<9;i++){float k=float(i);float s=h1(vec2(k,3.));float x=mix(.375,.585,fract(k*.618+.13));
    float L=.03+.42*s*smoothstep(k*.9,k*.9+6.,n)+.012*sin(t*.35+k*2.)+wrong*.12*s;
    float d=x-MO.x;float y0=MO.y+.03-d*d*(2.+n*.12);
    if(n-k*.55<.4||abs(d_=f.x-x)>.02||f.y<y0)continue;float dr=drip(f,x,y0,L,.0058+.003*s);h=max(h,dr*.62);ma=max(ma,smoothstep(.15,.5,dr));}
  return vec2(h,ma)*smoothstep(.0,.05,sm);}
float height(vec2 f){return blood(f).x;}
void main(){vec2 p=(FC-.5*res)/res.y;p.y=-p.y;
  float lunge=wrong*wrong;float br=1.+.012*sin(t*.55);
  float S=1.62*(1.+.10*dread)*br*(1.+.34*lunge)*(1.+open*open*9.);           // the drawing's height, in screens
  vec2 C=vec2(.476,.505);vec2 lag=mouse*vec2(.014,.010);
  vec2 q=p-lag;q.x+=wrong*.012*(ns(vec2(floor(p.y*26.),floor(t*14.)))-.5)*8.*wrong;
  float a=-.055+.02*sin(t*.21);q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
  vec2 f=q/S;f.x/=.8;f+=C;
  float e=3.4/(res.y*S);
  vec2 bl_=blood(f);float h=bl_.x,hx=height(f+vec2(e/.8,0.))-height(f-vec2(e/.8,0.)),hy=height(f+vec2(0.,e))-height(f-vec2(0.,e));
  float m=bl_.y;
  vec3 n=normalize(vec3(-hx*3.,-hy*3.,.36));
  vec3 L1=normalize(vec3(mouse.x*1.2-.35,mouse.y*.9-.75,.72)),V=vec3(0,0,1),L2=normalize(vec3(.9,.35,.25));
  float df=max(dot(n,L1),0.),sp=pow(max(dot(reflect(-L1,n),V),0.),46.),rim=pow(max(dot(n,L2),0.),6.);
  float streak=texture(tex,grin(f)).r;
  vec3 col=mix(vec3(.10,.0,.008),vec3(.70,.012,.03),df*df*(.55+.6*streak));
  col+=vec3(1.,.86,.84)*sp*1.05+vec3(.50,.40,.55)*rim*.16;
  col*=.55+.6*smoothstep(1.1,.1,length(p-vec2(-.1,-.1)));
  // something behind the eyes, which looks at you
  float look=0.;for(int i=0;i<2;i++){vec2 ec=i==0?vec2(.362,.512):vec2(.594,.482);vec2 d=(f-ec-mouse*vec2(.018,.010))*vec2(.8,1.);
    float bl=smoothstep(.0,.06,abs(fract(t*.071)-.5));look+=exp(-dot(d,d)*(26000.-15000.*wrong))*(.55+.45*max(wrong,dread))*bl+exp(-dot(d,d)*1500.)*.05*(1.+5.*wrong);}
  look*=smoothstep(.85,1.,sm)*(1.-open*3.);
  vec3 fog=vec3(.16,.004,.012)*fbm(p*2.2+vec2(t*.03,-t*.02))*smoothstep(1.0,.2,length(p))*.55*(1.-open);
  float al=m*(1.-smoothstep(.55,1.,open));
  float rad=(S*.305-.06)*min(1.,open*2.2),cover=mix(1.,smoothstep(rad-.012,rad,length(p)),step(.001,open));   // unlocking: in between the eyes
  o=vec4(col*al+(1.-m)*(fog+vec3(1.,.90,.84)*max(look,0.)),max(al,cover*solid));}
