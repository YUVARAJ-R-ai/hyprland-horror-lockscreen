#version 440
#extension GL_GOOGLE_include_directive : require
// The corridor. Whoever stands there only moves while you type.
#include "night.glsl"
layout(binding = 1) uniform sampler2D tex;
float cap(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 q=p-a,c=b-a;float h=clamp(dot(q,c)/dot(c,c),0.,1.);return length(q-c*h)-mix(r1,r2,h);}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float body(vec2 p){vec2 h=rot(.24)*(p-vec2(.015,-.60));float d=length(h*vec2(1.32,1.))-.112;
  d=smn(d,cap(p,vec2(0.,-.50),vec2(0.,-.40),.030,.040),.05);d=smn(d,cap(p,vec2(-.10,-.37),vec2(.10,-.37),.045,.045),.06);
  d=smn(d,cap(p,vec2(0.,-.34),vec2(0.,.08),.105,.072),.05);
  d=min(d,cap(p,vec2(-.145,-.35),vec2(-.185,.06),.030,.022));d=min(d,cap(p,vec2(-.185,.06),vec2(-.165,.47),.022,.015));
  d=min(d,cap(p,vec2(.145,-.35),vec2(.180,.06),.030,.022));d=min(d,cap(p,vec2(.180,.06),vec2(.185,.49),.022,.015));
  d=smn(d,cap(p,vec2(-.045,.08),vec2(-.060,.90),.052,.024),.03);return smn(d,cap(p,vec2(.045,.08),vec2(.055,.90),.052,.024),.03);}
float zf;
float lamp(float i){float z=i*3.+1.5;float h=h1(vec2(i,7.));float fl=h>.62?step(.36,ns(vec2(t*(5.+9.*h),i*5.)))*.85+.05:.94+.06*ns(vec2(t*11.,i));
  float dz=z-zf;return mix(fl,1.,step(0.,dz)*.8)*(1.-smoothstep(-4.4,-1.2,dz)*smoothstep(.9,.2,dz))*(1.+.9*smoothstep(.2,1.5,dz)*smoothstep(9.,3.,dz))*step(0.,i)*smoothstep(i*.07,i*.07+.05,sm);}
vec3 lit(vec3 h,vec3 n){float s=0.;float c=floor(h.z/3.);for(int j=-1;j<=2;j++){float i=c+float(j);vec3 l=vec3(0.,-.78,i*3.+1.5)-h;float d2=dot(l,l);s+=lamp(i)*(.25+.75*max(dot(n,l)/sqrt(d2),0.))/(d2*1.1+.25);}return mix(vec3(.80,1.,.62),vec3(1.5,.05,.02),smoothstep(.02,.2,wrong))*s;}
void main(){vec2 p=(FC-.5*res)/res.y;p.y=-p.y;
  float w=wrong,near_=smoothstep(.02,.12,wrong),n12=min(len,12.)/12.;zf=mix(11.5,3.9,n12)+.02*sin(t*.7);
  zf=mix(zf,mix(1.35,.50,smoothstep(.1,.95,w)),near_);
  vec3 ro=vec3(.10*sin(t*.23)+mouse.x*.12,.03*sin(t*.41),open*open*20.),rd=normalize(vec3(p,1.02));
  rd.xz=rot(-mouse.x*.10)*rd.xz;rd.yz=rot(-mouse.y*.05)*rd.yz;rd.xy=rot(.012*sin(t*.19)+w*.05)*rd.xy;
  float tx=((rd.x>0.?1.:-1.)-ro.x)/rd.x,ty=((rd.y>0.?.9:-.8)-ro.y)/rd.y,th=min(tx,ty);vec3 h=ro+rd*th;
  vec3 n=tx<ty?vec3(-sign(rd.x),0,0):vec3(0,-sign(rd.y),0);vec3 al,em=vec3(0);
  float cz=fract(h.z/3.),ci=floor(h.z/3.);
  float dirt=fbm(vec2(h.z*1.7+h.x*2.,h.y*2.3+sign(rd.x)*7.)),fine=fbm(vec2(h.z*11.,h.y*13.+h.x*13.));
  if(tx<ty){float dado=smoothstep(.29,.30,h.y);vec2 tl=abs(fract(vec2(h.z*4.,h.y*6.))-.5);float gr=smoothstep(.47,.49,max(tl.x,tl.y));
    al=mix(vec3(.50,.52,.44),vec3(.20,.31,.26)*(1.-.55*gr),dado);al*=1.-.35*smoothstep(.012,.0,abs(h.y-.295));
    float run=smoothstep(.45,.75,ns(vec2(h.z*9.,h.y*.8+3.)))*smoothstep(.9,-.8,h.y);al*=.35+.95*dirt-.30*run;
    float dx=abs(cz-.98+(cz<.4?1.:0.)*1.);dx=abs(fract(cz+.5)-.5)*3.;                       // doors between the lamps
    float dr=step(dx,.42)*step(-.45,h.y);float fr=dr*(1.-step(dx,.37)*step(-.40,h.y));al=mix(al,vec3(.12,.13,.11)*(.5+fine),dr);al=mix(al,vec3(.25,.27,.22),fr);
    float ajar=step(.80,h1(vec2(floor(h.z/3.+.5),sign(rd.x)+3.)));al*=1.-ajar*step(dx,.37)*step(-.40,h.y)*.97;
  }else if(rd.y>0.){al=vec3(.17,.19,.16)*(.35+.9*dirt);vec2 tl=abs(fract(vec2(h.x*2.,h.z*2.))-.5);al*=1.-.5*smoothstep(.485,.497,max(tl.x,tl.y));}
  else{al=vec3(.42,.44,.37)*(.4+.8*dirt);vec2 tl=abs(fract(vec2(h.x*1.5,h.z*1.5))-.5);al*=1.-.45*smoothstep(.485,.497,max(tl.x,tl.y));
    vec2 l=abs(vec2(h.x,(cz-.5)*3.));float on=lamp(ci);float pn=step(l.x,.20)*step(l.y,.62);al*=1.-pn;em+=mix(vec3(.86,1.,.70),vec3(1.6,.10,.05),near_)*pn*(on*1.9+.03);}
  vec3 col=al*lit(h,n)*1.15+em;
  if(rd.y>0.&&ty<=tx){vec3 r=vec3(rd.x,-rd.y,rd.z);r.xz+=(fine-.45)*.05;float t2=(-.8-h.y)/r.y;vec3 c=h+r*t2;float i=floor(c.z/3.);vec2 l=abs(vec2(c.x,(fract(c.z/3.)-.5)*3.));
     float pn=smoothstep(.34,.08,l.x)*smoothstep(.85,.45,l.y)*step(abs(c.x),1.);float fz=.30+.70*pow(1.-rd.y,4.);col+=mix(vec3(.80,1.,.64),vec3(1.5,.06,.03),near_)*pn*lamp(i)*fz*.34*(.5+dirt);}
  // the clock hangs from the ceiling
  vec3 clk=vec3(0);float ts=(3.1-ro.z)/rd.z;vec3 sg=ro+rd*ts;vec2 su=(sg.xy-vec2(0.,-.655))/vec2(.31,.115);float inS=step(max(abs(su.x),abs(su.y)),1.)*step(0.,ts);
  float rod=step(abs(abs(sg.x)-.21),.006)*step(sg.y,-.76)*step(0.,ts);
  float glow=exp(-dot(su*vec2(.75,.8),su*vec2(.75,.8))*.9)*step(0.,ts);
  float fg=exp(-th*.062);col*=fg;
  // somebody
  float tf=(zf-ro.z)/rd.z;vec3 q=ro+rd*tf;q.y-=(.52+.02*sin(t*3.))*near_;q.x+=.012*sin(t*41.)*near_*w;float bd=body(q.xy);float px=tf*1.6/res.y;float bo=smoothstep(px,-px,bd)*step(0.,tf)*step(tf,th+.6)*(1.-step(.001,open));
  col=mix(col,vec3(.004,.005,.004)+vec3(.10,.13,.08)*smoothstep(-.018,.0,bd)*.25*fg*(1.-near_)+vec3(.9,.03,.015)*smoothstep(-.011,.0,bd)*smoothstep(.1,-.62,q.y)*(.35+.65*fbm(q.xy*40.))*near_*.55,bo);
  {vec2 hq=rot(.24)*(q.xy-vec2(.015,-.60));vec2 e=vec2(abs(hq.x)-.036,hq.y+.012);float ey=exp(-dot(e,e)*160000.)+.10*exp(-dot(e,e)*5000.);col+=vec3(1.,.88,.80)*ey*near_*bo*1.5;}
  float sh=exp(-pow(length((h.xz-vec2(0.,zf))*vec2(2.2,1.1)),2.)*2.)*step(0.,rd.y)*step(ty,tx);col*=1.-.8*sh;
  float fr_=1.-bo*step(zf,3.1);inS*=fr_;rod*=fr_;glow*=fr_;
  if(inS>.5){vec2 uv=su*.5+.5;float c=texture(tex,vec2(uv.x,uv.y)).r;float fr=step(.955,max(abs(su.x),abs(su.y)*1.0));vec2 gd=abs(fract(uv*vec2(86.,33.))-.5);c=c*(1.-.55*smoothstep(.28,.5,max(gd.x,gd.y)))+.5*textureLod(tex,uv,3.6).r;col=vec3(.012)+fr*vec3(.06,.07,.055);clk=vec3(1.,.075,.04)*c*1.6;}
  col=mix(col,vec3(.03),rod*(1.-inS));col+=clk+vec3(.9,.04,.02)*glow*.10*(1.-inS);
  col=1.-exp(-col*1.25);col+=(h1(FC+fract(t)*77.)-.5)*.030;col*=smoothstep(1.35,.35,length(p));
  vec2 hs=vec2(.10,.17)*(1.+open*open*14.);float hole=step(.001,open)*smoothstep(.0,.2,open)*smoothstep(.006,-.006,max(abs(p.x)-hs.x,abs(p.y)-hs.y));
  o=vec4(max(col,0.)*(1.-hole),1.-hole);}
