#version 440
#extension GL_GOOGLE_include_directive : require
// The horizon: a black hole. Every ray is followed as it bends.
#include "night.glsl"
vec3 stars(vec3 d){vec2 u=vec2(atan(d.z,d.x)*24.,asin(clamp(d.y,-1.,1.))*48.);vec3 c=vec3(0);for(int k=0;k<2;k++){vec2 i=floor(u),f=fract(u)-.5;float h=h1(i+float(k)*7.);vec2 of=vec2(h1(i+3.),h1(i+5.))-.5;c+=step(.86,h)*smoothstep(.10,.0,length(f-of*.7))*mix(vec3(.6,.75,1.),vec3(1.,.8,.6),h1(i+9.))*h1(i+2.);u=u*1.7+4.;}
  return c+vec3(.05,.03,.07)*pow(fbm(d.xy*3.+d.z),3.)*2.;}
void main(){vec2 p=(FC-.5*res)/res.y;
  float far=mix(15.5-3.*dread,8.2,wrong)*(1.-open*.93);
  p.x-=.30*(1.-open)*min(1.,res.x/res.y-.3);
  float a=mouse.x*.35+t*.012,el=.16+mouse.y*.16+wrong*.18;
  vec3 ro=vec3(sin(a)*cos(el),sin(el),cos(a)*cos(el))*far,f=normalize(-ro),s=normalize(cross(f,vec3(sin(.10),cos(.10),0.))),u=cross(s,f);
  vec3 rd=normalize(p.x*s+p.y*u+1.35*f),x=ro,v=rd;vec3 h_=cross(x,v);float h2=dot(h_,h_);
  vec3 col=vec3(0);float tr=1.;float hit=0.,rm=1e3;
  float jit=h1(FC)*.35;
  for(int i=0;i<110;i++){float r=length(x);rm=min(rm,r);if(r<1.){hit=1.;break;}if(r>far*1.3+6.&&dot(x,v)>0.)break;
    float dt=clamp((r-.85)*.16,.035,1.3)*(1.+(i==0?jit:0.));vec3 y=x;v+=-1.5*h2*x/pow(r,5.)*dt;x+=v*dt;
    if(y.y*x.y<0.){float k=y.y/(y.y-x.y);vec3 c=mix(y,x,k);float q=length(c.xz);float ro_=8.2+1.2*min(len,12.)/12.;
      if(q>2.3&&q<ro_){float an=atan(c.z,c.x),sp=t*(1.1+wrong*3.+key)*4.2/pow(q,1.5);vec2 w=vec2(cos(an+sp),sin(an+sp))*q;
        float n=fbm(vec2(q*4.2,0.)+w*.35),n2=fbm(vec2(q*11.,3.)+w*.9);float den=smoothstep(2.3,2.9,q)*smoothstep(ro_,3.6,q);
        float br=den*(.18+1.7*n*n*1.6+.7*(n2-.35));br=max(br,0.);
        vec3 td=normalize(vec3(-c.z,0.,c.x));float dop=1./(1.+dot(td,normalize(v))*.62/sqrt(q*.42));dop=pow(dop,3.2);
        float T=clamp(1.35-(q-2.3)*.20,0.,1.4);vec3 cc=mix(vec3(.75,.12,.02),vec3(1.,.56,.20),smoothstep(0.,.65,T));cc=mix(cc,vec3(1.,.95,.86),smoothstep(.6,1.3,T));
        cc=mix(cc,cc*vec3(1.1,.16,.12),max(wrong,dread*.6)*.9);
        col+=tr*cc*br*dop*(1.25+key*.8+wrong*.5);tr*=1.-clamp(br*.75,0.,.85);}}
    if(tr<.03)break;}
  if(hit<.5)col+=tr*stars(normalize(v))*(1.-wrong*.7);
  col+=vec3(1.,.72,.42)*exp(-abs(rm-1.52)*16.)*(1.-hit)*.30*tr;
  col*=smoothstep(0.,1.,sm);col=1.-exp(-col*1.35);
  float hole=hit*smoothstep(.0,.35,open);o=vec4(col*(1.-hole),1.-hole);}
