import {bathymetry} from './waterBed'

/** Sample the physical bank, not the silhouette in screen coordinates.
 * Surface, ripple and bottom all use metres. A refracted ray advances along
 * the surveyed bed before any sky or reflected radiance is added. */
export const surfaceLight=/* glsl */`
  varying vec3 P;
  varying vec4 mirrorCoord;
  uniform vec3 deep,sky,flare,bedLight,sunDir;
  uniform vec4 festival[3],hulls[16];
  uniform int hullCount;
  uniform float time,gain,phase,weather;
  uniform sampler2D reflection,ripple,shoal,shadow;
  uniform vec2 pixel,shadowStep;
  uniform mat4 shadowMatrix;
  const mat2 W1=mat2(.93969,.34202,-.34202,.93969);
  const mat2 W2=mat2(.57358,-.81915,.81915,.57358);
  const mat2 W3=mat2(.95106,-.30902,.30902,.95106);
  ${bathymetry}
  // Map normals are divergence-free in time. Drift along the river, a
  // little reflected swell in the bay, longer breakers along the sand bar.
  vec3 current(vec2 p,float t,float surf){
    #ifdef WATER_RIVER
      vec2 a=p-vec2(.586,.021)*t;
      vec2 b=p-vec2(.425,-.156)*t;
      vec3 g=texture2D(ripple,(W1*a)*vec2(.052,.104)).rgb-.5;
      vec3 j=texture2D(ripple,(W2*b)*vec2(.071,.156)).rgb-.5;
      vec3 m=texture2D(ripple,(W3*(p-vec2(.215,.047)*t))*vec2(.165,.247)).rgb-.5;
      return vec3((g.xy*W1*.341+j.xy*W2*.356+m.xy*W3*.174)*vec2(.626,.894),.612*g.z+.474*j.z+.214*m.z);
    #elif defined(WATER_INLET)
      vec3 g=texture2D(ripple,(W1*p)*vec2(.049,.099)+vec2(.0051,.046)*t).rgb-.5;
      vec3 j=texture2D(ripple,(W2*p)*vec2(.073,.159)-vec2(.0167,.0391)*t).rgb-.5;
      vec3 m=texture2D(ripple,(W3*p)*vec2(.147,.291)+vec2(.067,-.101)*t).rgb-.5;
      return vec3(g.xy*W1*.556+j.xy*W2*.462+m.xy*W3*.193,.628*g.z+.476*j.z+.283*m.z);
    #else
      vec3 g=texture2D(ripple,(W3*p)*vec2(.033,.048)+vec2(.004,-.037)*t).rgb-.5;
      vec3 j=texture2D(ripple,(W1*p)*vec2(.047,.095)-vec2(-.0074,.0453)*t).rgb-.5;
      vec3 m=texture2D(ripple,(W2*p)*vec2(.11,.163)+vec2(.013,-.082)*t).rgb-.5;
      float wake=sin(3.213*p.y-2.61*t+g.z*2.79+.118*p.x)*surf;
      return vec3(g.xy*W3*.571+j.xy*W1*.486+m.xy*W2*.217+vec2(0.,wake*.075),.642*g.z+.487*j.z+.171*m.z+.061*wake);
    #endif
  }
  float shadowFactor(vec3 point){
    vec4 u=shadowMatrix*vec4(point,1.);
    vec3 s=u.xyz/u.w*.5+.5;
    float collar=1.-smoothstep(.337,.494,max(abs(s.x-.5),abs(s.y-.5)));
    if(collar<.001||s.z<.001||s.z>.999)return 1.;
    vec2 a=shadowStep*vec2(.582,1.811);
    vec4 hit=vec4(
      textureLod(shadow,s.xy+a,0.).r,textureLod(shadow,s.xy-a,0.).r,
      textureLod(shadow,s.xy+vec2(-a.y,a.x),0.).r,textureLod(shadow,s.xy+vec2(a.y,-a.x),0.).r);
    return 1.-.49*collar*dot(smoothstep(.00008,.00121,vec4(s.z)-hit),vec4(.25));
  }
  // Half-width of the chine at mean draught. Same taper and length as
  // the launch mesh. Project in hull space to keep the wake on the boat.
  vec2 contact(vec2 p){
    vec2 h=vec2(0.);
    for(int i=0;i<16;i++){
      if(i>=hullCount)break;
      vec4 k=hulls[i];
      vec2 d=p-k.xy;
      if(dot(d,d)>14.5)continue;
      vec2 q=vec2(dot(d,vec2(k.z,-k.w)),dot(d,k.wz));
      float t=clamp(q.y/4.711+.5,0.,1.);
      float w=.739*(1.-.159*pow(1.-t,4.)-.973*pow(t,4.));
      float margin=max(abs(q.x)-w,abs(q.y)-2.34);
      h.x=max(h.x,1.-smoothstep(-.23,.422,margin));
      float locus=margin-.058-.052*sin(q.y*5.4+phase*1.79);
      h.y=max(h.y,(1.-smoothstep(.012,.086,abs(locus)))*(.48+.52*sin(phase*2.47-5.1*q.y)));
    }
    return h;
  }
  float noise(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float drizzle(vec2 p){
    vec2 id=floor(p);
    float mark=noise(id);
    vec2 c=fract(p)-.5+.434*(vec2(fract(134.76*mark),fract(441.2*mark))-.5);
    float age=fract(phase*(1.473+.592*mark)+mark*11.);
    float ring=1.-smoothstep(.001,.031,abs(length(c)-age*.279));
    return ring*(1.-age)*smoothstep(.04,.171,age);
  }

  void main(){
    #ifdef WATER_STRAIT
      // The structure below R134 is lower than the mean sea level.
      if(P.x>-39.2&&P.x<-29.4&&P.z>-18.2&&P.z<-10.6)discard;
      if(P.x>-36.17&&P.x<-32.47&&P.z>-24.106&&P.z<-5.213)discard;
    #endif
    vec2 a=P.xz;
    vec2 p=(floor(a*46.)+.5)/46.;
    vec3 eye=cameraPosition-P;
    float far=smoothstep(33.,98.,length(eye));
    vec3 v=normalize(eye);
    float swell=texture2D(ripple,W2*(a*.017)+time*vec2(.0021,.0072)).b-.5;
    float sandbar=texture2D(shoal,W1*(a*.031)).r-.52;
    Bed bed=survey(a,sandbar,sunDir);
    vec3 wave=current(mix(p,a,far),time,bed.surf);
    float swash=0.,foam=0.,wetSand=0.;
    #ifdef WATER_STRAIT
      if(bed.surf>.01){
        float breath=sin(.451*p.x+phase*.485+.997*swell);
        float lip=.391*sin(phase*1.463+p.x*.114+breath*.63)+.173*breath+.096*wave.z;
        swash=bed.edge+lip;
        wetSand=1.-smoothstep(-.067,.129,swash);
        bed.depth=max(.011,bed.depth+.127*lip*bed.surf);
        float lace=texture2D(shoal,W1*a*.108-vec2(.006,.061)*phase+wave.xy*.017).b;
        float leader=(1.-smoothstep(.017,.166+.133*wave.z,abs(swash-.066)));
        float curling=bed.edge+.273*breath+wave.z*.491+.491*swell;
        float phaseShift=fract((phase*.841+curling)*.391);
        float breaker=1.-smoothstep(.015,.11,abs(phaseShift-.449));
        float trail=1.-smoothstep(.041,.789,abs(swash-.36));
        foam=(leader*(.67+.332*lace)+trail*lace*.56+breaker*(.074+lace*.701+.617*max(wave.z,0.))*smoothstep(.41,1.41,bed.edge)*(1.-smoothstep(1.54,6.668,bed.edge)))*bed.surf;
        wetSand*=bed.surf;
      }
    #endif
    vec2 boats=contact(a);
    float salt=1.-smoothstep(.01,.17,abs(bed.edge-.064-.113*wave.z));
    foam+=.224*boats.y+.233*salt*(1.-bed.surf)*clamp(.612+2.4*wave.z,0.,1.);
    float depth=bed.depth;
    vec2 slopes=wave.xy*(.855-.416*far)*(weather>2.5?1.593:1.);
    vec3 n=normalize(vec3(-slopes.x,1.,-slopes.y));
    float cosV=clamp(dot(v,n),.001,1.);
    vec3 ray=refract(-v,n,.7502);
    // Clip the floor ray at a retaining wall. It must not see a basement
    // or project daylight sand across an underwater step.
    float travel=depth/max(.486,-ray.y);
    vec2 site=a+ray.xz*travel;
    Bed floorAt=survey(site,sandbar,sunDir);
    float hitWall=1.-smoothstep(.02,.28,floorAt.edge);
    float path=clamp(mix(travel,floorAt.depth/max(.486,-ray.y),.434),.001,11.);
    site=a+ray.xz*path;
    vec2 lower=(floor(site*62.)+.5)/62.;
    vec3 mineral=texture2D(shoal,lower/7.681).rgb;
    vec3 vein=texture2D(shoal,(W1*lower)/3.784).rgb;
    float caustic=texture2D(shoal,W3*(site*.214+wave.xy*.044)-vec2(.015,.012)*time).b;
    caustic+=.58*texture2D(shoal,W2*(site*.337+wave.xy*.073)+vec2(.003,.015)*time).b;
    float stain=.5+.382*sandbar+.199*swell;
    float gravel=.672*mineral.r+.328*vein.r;
    float green=smoothstep(.476,.712,gravel-.37*sandbar+.084*swell);
    vec3 stones=mix(vec3(.472,.367,.313),vec3(.29,.405,.286),green)*(.301+1.221*gravel);
    vec3 sand=vec3(.91,.732,.427)*(.325+.958*mineral.g+.208*(vein.g-.732));
    vec3 floorColor=mix(stones,sand,bed.sand);
    if(bed.stone>.001){
      vec3 gravelColor=mix(vec3(.049,.068,.058),vec3(.637,.692,.569),smoothstep(.183,.831,mineral.r));
      floorColor=mix(floorColor,gravelColor,bed.stone*.841);
    }
    float ledge=max(bed.sill,hitWall);
    if(ledge>.001){
      vec2 r=fract((site+vec2(.017,.013))/vec2(.847,.611));
      float gap=step(.028,min(r.x,r.y));
      floorColor=mix(floorColor,vec3(.486,.482,.357)*(.217+gravel)*(.51+.49*gap),ledge*.804);
    }
    float lit=min(bed.shade,shadowFactor(P));
    if(weather>1.5)lit=mix(lit,1.,.45);
    floorColor*=bedLight*(.93+.15*stain)*(.712+.288*lit);
    floorColor*=1.+(1.54*caustic+.074*wave.z)*lit*smoothstep(0.,.269,depth);
    vec3 extinction=vec3(1.412,.692,.626);
    #ifdef WATER_STRAIT
      extinction=vec3(1.317,.542,.507);
    #elif defined(WATER_RIVER)
      extinction=vec3(1.864,1.053,1.179);
    #endif
    vec3 trans=exp(-path*extinction);
    // Twice-scattered light shifts towards celadon in the shallows.
    vec3 body=deep*(.873+.629*swell+.286*wave.z);
    float shelf=.682*exp(-.514*depth);
    vec3 haze=mix(body,sky*vec3(.227,.918,.817),shelf);
    vec3 rgb=mix(haze,floorColor,trans);
    rgb*=vec3(.88,.978,.961)*(.614+.386*lit);
    // Reflection and transmission vary with incidence separately. Use the
    // actual projected mirror, with a much smaller distortion near contact.
    float fresnel=.0204+.9796*pow(1.-cosV,5.);
    float sheen=clamp(.116+.125*(1.-v.y)+.643*fresnel+.484*wave.z+.144*swell,.029,.916);
    vec2 uv=.5+.5*mirrorCoord.xy/mirrorCoord.w;
    float waveScale=(.3+.7*smoothstep(.013,1.511,depth))*(1.-.57*boats.x);
    uv+=waveScale*vec2(.052*wave.x,.141*wave.y+.039*wave.z);
    vec4 reflected=texture2D(reflection,clamp(uv,pixel,1.-pixel));
    float bound=smoothstep(.001,.035,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    float opacity=clamp(reflected.a,0.,1.)*bound;
    rgb=mix(rgb,sky*(.748+.192*lit),sheen*(.36+.64*smoothstep(.01,.775,depth)));
    vec3 imageColor=reflected.rgb*vec3(.744,.882,.887);
    rgb=mix(rgb,imageColor,opacity*(.402+.464*fresnel+.157*(1.-cosV)));
    rgb*=1.-.442*boats.x;
    rgb*=.93+.07*lit;
    #ifdef WATER_STRAIT
      if(wetSand>0.)rgb=mix(rgb,sand*bedLight*vec3(.706,.729,.797),wetSand);
    #endif
    // Broken glints are locked to the district sun. Do not add a broad
    // screen-space white stripe when looking across the light.
    vec3 bisector=normalize(sunDir+v);
    float ndh=clamp(dot(n,bisector),.0,1.);
    float hot=pow(ndh,420.);
    float trailX=1.-abs(dot(normalize(v.xz+.0001),normalize(sunDir.xz+.0001))+.998);
    float cone=smoothstep(.549,.996,trailX);
    float glitter=smoothstep(.228,.497,wave.z+.401*slopes.y+.217*swell);
    float glints=(hot*(.948+.921*glitter)+.246*pow(ndh,39.)+glitter*(.197+.637*cone))*(1.-wetSand);
    rgb+=flare*gain*(glints*lit*lit)*(1.-.516*opacity);
    // Night reflections from actual lamps and festival colours.
    if(weather>1.5&&weather<2.5){
      for(int i=0;i<3;i++){
        if(dot(festival[i].rgb,vec3(1.))<.001)continue;
        float a=abs(v.x/max(.099,v.z)+festival[i].w+wave.x*.323+.137*wave.z);
        rgb+=festival[i].rgb*(.089*exp(-a*a*58.)+exp(-a*a*225.)*(.154+.436*glitter))*(1.-opacity);
      }
    }else if(weather>2.5){
      float ring=drizzle(a*1.74)+.58*drizzle(W2*a*2.364+.844);
      rgb+=vec3(.234,.291,.373)*ring*(1.-far);
    }
    vec3 froth=mix(bedLight,sky,.389)*1.007;
    rgb=mix(rgb,froth,clamp(foam,0.,.868));
    gl_FragColor=vec4(max(vec3(0.),rgb),1.);
  }
`
