#version 440
#extension GL_GOOGLE_include_directive : require
// The eye. In its reflection: your screen, you, and sometimes somebody behind you.
#include "night.glsl"
float person(vec2 q){q.y+=.0;float h=length(q*vec2(1.25,1.))-.012;float b=min(max(abs(q.x)-.0045,abs(q.y-.012)-.010),max(length((q-vec2(0.,.046))*vec2(1.,1.15))-.031,-(q.y-.012)));return smoothstep(.003,-.002,min(h,b));}
void main(){vec2 p=(FC-.5*res)/res.y;p.y=-p.y;
  vec2 q=p-gaze;float r=length(q);vec2 d=q/max(r,1e-4);
  float R=.375;float ru=length(q*vec2(1.+wrong*5.5,1.-wrong*.45));           // a wrong password makes it a slit
  float ip=smoothstep(pup-.004,pup+.012+.01*fbm(d*9.),ru);
  float x=clamp((r-pup)/(R-pup),0.,1.);
  float f1=fbm(d*15.+x*1.6+3.),f2=fbm(d*42.+x*2.4),cr=ns(d*7.+vec2(x*5.,1.));
  float fib=.25+1.25*f1*f1*1.7+.75*(f2-.42);
  vec3 ice=mix(vec3(.10,.20,.25),vec3(.62,.80,.84),clamp(fib,0.,1.));
  vec3 amb=mix(vec3(.24,.09,.01),vec3(.95,.55,.12),clamp(fib*1.1,0.,1.));
  vec3 iris=mix(amb,ice,smoothstep(.10,.42+.2*(f1-.5),x));
  iris=mix(iris,mix(vec3(.25,.0,.0),vec3(1.,.30,.03),clamp(fib,0.,1.)),wrong);
  iris*=.45+.75*smoothstep(.10,.85,cr);iris*=1.-.92*smoothstep(.72,1.02,x);
  iris*=.55+.8*smoothstep(-.3,.35,dot(q,normalize(vec2(.3,.8)))/R*.6+.1);iris*=ip;
  // the white, with its veins
  vec2 vq=p*1.0-gaze*.9;float vein=0.;float side=smoothstep(.30,.95,r);
  for(int i=0;i<3;i++){float k=float(i);vec2 w=vq*(5.+k*6.)+vec2(fbm(vq*7.+k),fbm(vq*7.+9.+k))*1.5;vein+=smoothstep(.055,.0,abs(ns(w+k*13.)-.5))*(.75-.18*k);}
  vec3 sc=mix(vec3(.60,.585,.57),vec3(.50,.36,.33),smoothstep(.45,1.1,abs(p.x)));
  sc=mix(sc,vec3(.52,.03,.02),clamp(vein*side*(.42+1.1*max(wrong,dread*.7)),0.,.95));sc*=1.05-.75*smoothstep(.25,1.0,length(p*vec2(.8,1.25)));
  vec3 col=mix(iris,sc,smoothstep(R-.012,R+.022,r));
  // the reflection on the wet surface
  vec2 m=(q-vec2(-.105,-.13))*vec2(1.,1.)-q*.10;m.x+=m.y*.10;m*=1.+dot(q,q)*1.4;
  float win=smoothstep(.004,-.004,max(abs(m.x)-.092,abs(m.y)-.058));
  float me=person(m-vec2(.012,.022));float it=person((m-vec2(-.052,.004))*.86)*smoothstep(.35,.8,max(max(wrong,dread),smoothstep(3.,9.,len)*.9));
  col+=win*vec3(.74,.86,.92)*(.74-.10*m.y*9.)*(1.-max(me,it*.93))*.8;
  vec2 g2=q-vec2(.13,.15);col+=vec3(.7,.8,.85)*exp(-dot(g2,g2)*900.)*.5;
  // the lids. It blinks when it wants to.
  float bt=fract(t/6.7),bl=smoothstep(.0,.012,bt)*smoothstep(.040,.016,bt);bl=max(bl*(1.-wrong),1.-smoothstep(.0,1.,sm));bl*=1.-step(.001,open);
  float up=-.40+.42*p.x*p.x-.05*wrong+gaze.y*.35,lo=.42-.34*p.x*p.x+.03*wrong+gaze.y*.18;
  up=mix(up,.30-.2*p.x*p.x,bl);lo=mix(lo,.32-.2*p.x*p.x,bl);
  float du=p.y-up,dl=lo-p.y,di=min(du,dl);
  col*=smoothstep(-.02,.20,du)*.85+.15;col*=smoothstep(-.02,.09,dl)*.6+.4;
  float skin=fbm(p*vec2(9.,26.)+vec2(0.,p.x*p.x*18.));vec3 sk=vec3(.052,.040,.040)*(.35+1.0*skin)*exp(-max(-di,0.)*5.5);
  sk+=vec3(.24,.12,.105)*smoothstep(.034,.0,abs(di+.010))*smoothstep(1.0,.2,abs(p.x))*(.35+.6*skin);
  float wet=smoothstep(.006,.0,abs(dl-.004))*smoothstep(.45,.75,ns(vec2(p.x*24.,1.)));
  col=mix(sk,col,smoothstep(-.004,.006,di))+vec3(.8,.85,.9)*wet*.5;
  float hole=step(.001,open)*(1.-ip)*smoothstep(0.,.25,open);
  o=vec4(col*(1.-hole),1.-hole);}
