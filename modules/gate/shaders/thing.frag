#version 440
#extension GL_GOOGLE_include_directive : require
// The thing: black liquid with somebody inside it.
#include "night.glsl"
const float P=1.618034;
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smx(float a,float b,float k){return -smn(-a,-b,k);}
mat2 A,B;float calm,scr;
float spikes(vec3 d){d.xz=A*d.xz;d.xy=B*d.xy;vec3 a=abs(d);
  vec4 m=vec4(dot(a,vec3(.57735)),dot(a,vec3(0.,.356822,.934172)),dot(a,vec3(.934172,0.,.356822)),dot(a,vec3(.356822,.934172,0.)));
  vec3 k=vec3(dot(a,vec3(0.,.850651,.525731)),dot(a,vec3(.525731,0.,.850651)),dot(a,vec3(.850651,.525731,0.)));
  return dot(exp((m-1.)*92.),vec4(1.))+.72*dot(exp((k-1.)*64.),vec3(1.));}
float map(vec3 p){float r=length(p);vec3 d=p/max(r,1e-3);
  float am=(.30+.10*sin(t*1.3+d.x*3.)+.35*key)*(1.-.92*calm)*(1.+.0*scr);
  float c=max(calm,smoothstep(.08,.5,scr));am*=1.-.95*c;
  float blob=r-1.-am*spikes(d)-.045*sin(p.x*3.+t)*sin(p.y*2.6-t*.8)*sin(p.z*3.);
  if(c<.01)return blob*.62;
  vec3 q=p;q.x=abs(q.x);float jaw=.26*scr;
  float h=length((p-vec3(0.,.16,0.))*vec3(1.16,.90,1.04))-.92;
  h=smn(h,length((p-vec3(0.,-.58-jaw,.26))*vec3(1.05,.95,1.))-.46,.34);
  h=smn(h,length((q-vec3(.40,-.06,.66))*vec3(1.,1.5,1.))-.21,.22);                         // cheekbones
  h=smn(h,length((q-vec3(.30,.34,.77))*vec3(.75,2.1,1.))-.17,.16);                          // brow
  h=smn(h,length((p-vec3(0.,-.03,.92))*vec3(2.3,1.05,1.25))-.19,.16);
  h=smx(h,-(length((q-vec3(.33,.16,.97))*vec3(.86,1.2,.80))-.205),.13);                    // sockets
  h=smx(h,-(length((p-vec3(0.,-.56-jaw*.9,.86))*vec3(1.20,1./(.22+1.25*scr),.75))-.27-.05*scr),.10);
  h+=.012*sin(p.y*17.+t*2.+3.*sin(p.x*4.))*(1.-.6*scr);
  return mix(blob,h,c)*.62;}
vec3 env(vec3 d){float a=atan(d.x,d.z);float s=smoothstep(.24,.10,abs(d.x-.62-d.y*.12))*smoothstep(-.6,.2,d.y+.4)*1.5+smoothstep(.15,.05,abs(d.x+.72+d.y*.2))*.9;
  s+=smoothstep(.80,.97,d.y)*1.0;vec3 c=vec3(.96,.98,1.)*s;c+=vec3(.10,.22,.48)*smoothstep(-.2,-.95,d.y)*.55+vec3(.42,.06,.36)*smoothstep(.35,1.,-d.x)*.32+vec3(.05,.34,.36)*smoothstep(.4,1.,d.x)*.30;return c;}
void main(){vec2 p=(FC-.5*res)/res.y;
  calm=smoothstep(1.,9.,len)*(1.-wrong);scr=wrong;A=rot(t*.21+mouse.x*.5);B=rot(t*.13);
  float z=5.1-1.55*wrong-3.1*open;vec3 ro=vec3(0.,-.03,z),rd=normalize(vec3(p,-1.62));
  float yw=-mouse.x*.45,pt=mouse.y*.28;if(wrong>.01){yw*=1.-wrong;yw+=.05*sin(t*43.)*wrong;}
  ro.yz=rot(pt)*ro.yz;rd.yz=rot(pt)*rd.yz;ro.xz=rot(yw)*ro.xz;rd.xz=rot(yw)*rd.xz;
  float b=dot(ro,rd),c=dot(ro,ro)-3.1,di=b*b-c;vec3 col=vec3(0);float al=0.,near=1e3;
  if(di>0.){float s=max(-b-sqrt(di),0.),e=-b+sqrt(di);float d=1.;for(int i=0;i<72;i++){d=map(ro+rd*s);near=min(near,d/s);if(d<.0016*s||s>e)break;s+=d;}
    if(s<e){vec3 x=ro+rd*s;vec2 h=vec2(.0035,-.0035);vec3 n=normalize(h.xyy*map(x+h.xyy)+h.yyx*map(x+h.yyx)+h.yxy*map(x+h.yxy)+h.xxx*map(x+h.xxx));
      vec3 r=reflect(rd,n);float ca=max(dot(n,-rd),0.),fr=.05+.95*pow(1.-ca,4.5);float oc=clamp(map(x+n*.20)/.124,0.,1.);
      vec3 film=.5+.5*cos(6.283*(vec3(0.,.33,.67)+ca*1.7+n.y*.35+t*.03));
      col=env(r)*(.42+.95*fr)*mix(vec3(1.),film*1.5,.28)*(.2+.8*oc);col+=film*fr*.12*oc+vec3(.055,.062,.085)*pow(.5+.5*dot(n,normalize(vec3(-.4,.75,.5))),3.)*oc;
      float cc=max(calm,smoothstep(.08,.5,scr)),jw=.26*scr;float mo=length((x-vec3(0.,-.56-jw*.9,.86))*vec3(1.20,1./(.22+1.25*scr),.75))/(.27+.05*scr);
      float so=length((vec3(abs(x.x),x.yz)-vec3(.33,.16,.97))*vec3(.86,1.2,.80))/.205;
      col*=1.-cc*max(.97*smoothstep(1.16,1.0,mo),(.60+.36*scr)*smoothstep(1.22,.98,so));
      vec2 ey=vec2(abs(x.x)-.31,x.y-.15);col+=vec3(1.,.16,.10)*exp(-dot(ey,ey)*2600.)*step(0.,x.z)*(scr*1.6+(.10+.9*dread)*calm);
      col+=vec3(1.,.05,.02)*scr*(1.-oc)*.10*smoothstep(-.1,-.7,x.y);al=1.;}
  }
  col*=smoothstep(0.,1.,sm);
  float gr=exp(-dot(p,p)*2.6);vec3 bg=(vec3(.030,.034,.055)+vec3(.10,.0,.01)*wrong)*gr;al=max(al,smoothstep(.006,.0,near));
  vec2 mc=vec2(0.,-.20)*(1.-open);float hole=step(.001,open)*smoothstep(open*open*1.25,open*open*1.25-.02,length(p-mc));
  col=1.-exp(-col*1.5);o=vec4((col+bg*(1.-al))*(1.-hole),max(al,solid)*(1.-hole));}
