
export const vertex=/* glsl */`
  uniform mat4 shadowMatrix;
  uniform float clock;
  varying vec3 W,N,base,tuning;
  varying vec2 U;
  varying vec4 S;
  #ifdef ACTOR
    uniform vec4 region;
    uniform vec3 tint;
    varying vec3 spriteRight,spriteUp,shadowPlane;
  #else
    attribute vec3 pigment;
    attribute vec3 surface;
    attribute vec4 footing;
    varying vec4 fixedFoot;
  #endif
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    vec3 rawN=mat3(modelMatrix)*normal;
    float nLen=dot(rawN,rawN);
    vec3 n=nLen>1e-8?rawN*inversesqrt(nLen):vec3(0.,1.,0.);
    #ifdef ACTOR
      U=uv*region.zw+region.xy;
      base=tint;
      tuning=vec3(0.);
      // Texture directions rotate with the billboard. Some atlas cells
      // are read right-to-left, including the original-resolution poses.
      vec3 r0=modelMatrix[0].xyz,r1=modelMatrix[1].xyz;
      spriteRight=(dot(r0,r0)>1e-8?normalize(r0):vec3(1.,0.,0.))*(region.z<0.?-1.:1.);
      spriteUp=dot(r1,r1)>1e-8?normalize(r1):vec3(0.,1.,0.);
      // The sun uses an orthographic projection. Preserve the exact plane
      // in shadow coordinates even when the light is behind the sprite.
      mat3 toShadow=mat3(shadowMatrix);
      vec3 sp=cross(toShadow*spriteRight,toShadow*spriteUp);
      shadowPlane=dot(sp,sp)>1e-8?normalize(sp):vec3(0.,0.,1.);
      S=shadowMatrix*p;
    #else
      U=uv;
      base=pigment;
      fixedFoot=footing*.01;
      tuning=surface;
      p.x+=surface.z*(sin(clock*1.84+p.x*1.12+p.z*.8)+.42*cos(clock*3.7+p.z*1.45+p.y));
      p.y+=surface.z*.38*cos(clock*1.72+p.x*1.12+p.z*.8);
      S=shadowMatrix*vec4(p.xyz+n*.014,1.);
    #endif
    W=p.xyz;
    N=n;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`
export const fragment=/* glsl */`
  uniform sampler2D tex,grain,shadow,address,firstExposure;
  uniform vec3 upper,lower,solar,sunDir,haze;
  uniform vec4 floorPlane,shaft;
  uniform mat4 projectionMatrix;
  #ifdef ACTOR
    uniform vec4 region,sillBase,sillTop;
    varying vec3 spriteRight,spriteUp,shadowPlane;
  #else
    varying vec4 fixedFoot;
  #endif
  uniform float floorY,setAlpha,sectionTop,surfacePass,shopView;
  #if defined(CUTAWAY) || defined(ACTOR)
    uniform float coverage;
    #ifdef BORE
      uniform vec2 bore;
    #endif
  #endif
  uniform vec4 lamps[LIGHTS],powers[LIGHTS],targets[LIGHTS];
  uniform vec2 mist,shadowStep;
  uniform float actorLight,clock,wet,neon,party;
  uniform bool shadowPass,multisample;
  varying vec2 U;
  varying vec3 W,N,base,tuning;
  varying vec4 S;

  const mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
  float visibility(float d){
    if(shadowStep.x<=0.||abs(S.w)<1e-5)return 1.;
    vec3 t=S.xyz/S.w*.5+.5;
    if(any(lessThan(t,vec3(.001)))||any(greaterThan(t,vec3(.999))))return 1.;
    float bias=.000075+.0004*(1.-clamp(d,.0,1.));
    float s=0.;
    vec2 p=vec2(1.,0.);
    #ifdef ACTOR
      ivec2 size=textureSize(shadow,0);
    #endif
    #if LIGHTQUALITY==0
      const int taps=4;
    #else
      const int taps=10;
    #endif
    for(int i=0;i<taps;i++){
      p=rot*p;
      vec2 uv=t.xy+p*shadowStep*sqrt(float(i)+.5);
      #ifdef ACTOR
        // A neighbouring depth texel on this same tilted plane can be
        // closer to the light. Ignore just that self-hit. Walls, other
        // actors and scenery still occlude, and the sprite still casts.
        ivec2 tap=clamp(ivec2(uv*vec2(size)),ivec2(0),size-1);
        float z=texelFetch(shadow,tap,0).x;
        vec2 center=(vec2(tap)+.5)/vec2(size);
        if(abs(dot(vec3(center,z)-t,shadowPlane))<.00001)z=1.;
      #else
        float z=textureLod(shadow,uv,0.).x;
      #endif
      s+=smoothstep(-.00021,.00013,z-t.z+bias);
    }
    return s/float(taps);
  }
  float shine(vec3 n,vec3 v,vec3 l,float gloss){
    float r=clamp(gloss,0.,1.);
    if(r<=0.)return 0.;
    vec3 h=v+l;
    float hl=dot(h,h);
    if(hl<1e-6)return 0.;
    float b=max(0.,dot(n,h*inversesqrt(hl)));
    if(b<=1e-5)return 0.;
    return (pow(b,14.)*.14+pow(b,16.+r*76.)*(r*1.23+.18))*r;
  }
  float assembly(){
    float result=1.;
    #ifndef ACTOR
      if(fixedFoot.w< -2.5){
        // The silver backing sees the actual inside of the wall which
        // has been put aside for the main camera. Exclude low cut caps.
        int id=int(clamp(floor(fixedFoot.x+.5),0.,255.));
        vec4 slot=texelFetch(address,ivec2(id,0),0);
        result=dot(slot,1.-step(vec4(.5),abs(vec4(fixedFoot.y)-vec4(0.,1.,2.,3.))));
        if(surfacePass<-.5)result=abs(fixedFoot.y-2.)<.5?0.:1.;
      }
    #endif
    return result;
  }
  void main(){
    // Clip the moving consist at the tunnel jambs in the colour, shadow
    // and reflected views. Its route extends under the next station.
    #ifdef BORE
      if(W.x<bore.x || W.x>bore.y)discard;
    #endif
    #ifdef TRACK_WINDOW
      if(W.z<TRACK_START || W.z>TRACK_END)discard;
    #endif
    #ifdef SIGN_MAP
      vec2 uvSign=U;
      // Negative gloss is reserved for recessed scenery. Its atlas rectangle
      // includes overscan. Shift the view inside the reveal, never the frame.
      if(tuning.y<-.9){
        vec3 toEye=cameraPosition-W;
        float el=dot(toEye,toEye);
        vec3 eye=el>1e-8?toEye*inversesqrt(el):vec3(0.,0.,1.);
        uvSign-=vec2(38.*dot(eye.xz,vec2(N.z,-N.x)),34.*eye.y)/2048.;
      }
      vec4 map=texture2D(tex,vec2(uvSign.x,1.-(1.-uvSign.y)*2048./float(textureSize(tex,0).y)));
    #elif defined(ACTOR)
      vec2 du=1./vec2(textureSize(tex,0));
      vec2 rMin=min(region.xy,region.xy+region.zw);
      vec2 rMax=max(region.xy,region.xy+region.zw);
      vec2 Ua=clamp(U,rMin+du*.5,rMax-du*.5);
      vec4 map=texture2D(tex,Ua);
    #elif defined(BANDED)
      // Integrate perpendicular to a joint. Keep the tile columns and
      // vertical shutter rails sharp as the camera eases to a stop.
      vec2 spanV=vec2(0.,fwidth(U.y)*.63);
      vec4 map=(texture2D(tex,U-spanV)+texture2D(tex,U+spanV))*.266+texture2D(tex,U)*.468;
    #elif defined(SILVER_PANE)
      vec4 map=vec4(texture2D(tex,vec2(1.-U.x,U.y)).rgb,1.);
    #else
      vec4 map=texture2D(tex,U);
    #endif
    #ifndef ACTOR
      // -2 identifies a physical stair. It belongs to both adjacent
      // levels, even after the top slab has been put aside.
      if(!shadowPass&&floorPlane.w>.5){
        bool staircase=abs(fixedFoot.w+2.)<.2;
        if(!staircase){
          if(dot(floorPlane.xy,W.xz)>floorPlane.z)discard;
        }else{
          // A bottom landing sees only its own incoming flights. The long
          // express stairs bypass the local level in a closed service duct.
          if(floorPlane.w>2.5 && abs(fixedFoot.z-shaft.y)>.18)discard;
          if(fixedFoot.y*shaft.x>.021)discard;
          // Only the actual stair mouth projects into the lower station.
          if(floorPlane.w>2.5||floorPlane.w>1.5&&abs(fixedFoot.x-shaft.w)<.1){
            // A long flight has a solid triangular foundation all the way
            // to the lower level. Clipping by altitude alone exposed a wall
            // twenty metres long through the next station. Section the
            // foundation at the same riser as the treads.
            // Never skim along the walking surface. Shear the entire
            // concrete section across the run and shorten only the
            // wall above it. A horizontal cut through the nosings
            // repeatedly exposed the raw steel under the white tiles.
            if(abs(W.x-fixedFoot.x)>shaft.z*1.777+.217)discard;
            if(abs(fixedFoot.y)>.5&&W.y>fixedFoot.z+shaft.z)discard;
          }
        }
      }
    #endif
    #ifdef BLENDED
      float translucence=setAlpha*assembly();
      #ifdef CUTAWAY
        if(surfacePass>-.5)translucence*=coverage;
      #endif
      gl_FragColor=vec4(base,map.a*tuning.x*translucence);
      return;
    #elif defined(LEAF)
      // Use fractional sample coverage only for solid geometry. Masks,
      // shadows and dissolves keep their own alpha and depth semantics.
      float leafEdge=max(fwidth(map.a),.08);
      float leafSamples=1.;
      if(multisample&&!shadowPass&&surfacePass>=0.&&surfacePass<1.5){
        leafSamples=clamp(.5+(map.a-.48)/leafEdge,0.,1.);
        if(leafSamples<=0.)discard;
      }else if(map.a<.48)discard;
    #else
      if(map.a<.48)discard;
    #endif
    if(shadowPass){gl_FragColor=vec4(1.);return;}
    #ifdef ACTOR
      if(floorPlane.w>2.5||sectionTop<floorY+1.427)discard;
    #else
      bool paidFlight=floorPlane.w>1.5&&floorPlane.w<2.5;
      if(W.y>sectionTop&&(!paidFlight||abs(fixedFoot.w+2.)<.2))discard;
    #endif
    // Opaque sprites, other people and the set share the same depth test.
    // A foreground fragment never samples a character texture.
    float nearAlpha=1.;
    #ifdef ACTOR
      float show=surfacePass>1.5 && (surfacePass<2.5 || surfacePass>3.5) ? coverage : 1.;
    #else
      float show=assembly();
      #ifdef CUTAWAY
        if(surfacePass>-.5)show*=coverage;
      #endif
      if(show<=.001)discard;

    #endif
      // 0 direct (single-pass views), 1 opaque, 2 moving occluders,
      // 3 stable surfaces of a dissolving room. Never let a near-zero
      // wall punch a hole through the other surfaces in that room.
      if(surfacePass>3.5){
        // A fainter front assembly cannot replace a more opaque one
        // behind it. Find the next stronger exposure only. Equal alpha
        // includes the back face, trim and fittings of this same assembly.
        if(show>=.999)discard;
        nearAlpha=show*setAlpha;
        float front=texelFetch(firstExposure,ivec2(gl_FragCoord.xy),0).a;
        if(front<=.001||nearAlpha<=front+.0006)discard;
      }else if(surfacePass>2.5){
        if(show<.999)discard;
        nearAlpha=setAlpha;
      }else if(surfacePass>1.5){
        if(show>=.999)discard;
        nearAlpha=show*setAlpha;
      }else if(surfacePass>.5){
        if(show<.999||setAlpha<.999)discard;
      }else if(show*setAlpha<.5)discard;
    vec3 albedo=base*map.rgb;
    float nl=dot(N,N);
    vec3 n=nl>1e-8?N*inversesqrt(nl):vec3(0.,1.,0.);
    if(!gl_FrontFacing)n=-n;
    vec3 toCam=cameraPosition-W;
    float vl=dot(toCam,toCam);
    vec3 v=vl>1e-8?toCam*inversesqrt(vl):vec3(0.,0.,1.);
    float shineK=tuning.y;
    float ndl=dot(n,sunDir);
    #ifdef LEAF
      ndl=.41+abs(ndl)*.49;
    #endif
    float vis=visibility(ndl);
    float grit=.0;
    float wetMask=.0;
    float puddle=.0;
    #ifndef ACTOR
      vec3 a=abs(n);
      vec2 q=a.y>.6?W.xz:(a.x>.6?W.zy:W.xy);
      // This pattern covers the entire set. Forcing LOD zero here makes
      // even a smooth wall sparkle under a moving lens at grazing angles.
      grit=texture2D(grain,q*vec2(.195,.182)).r-.31;
      albedo*=clamp(1.+grit*1.78,.64,1.39);
      if(wet>.0&&n.y>.8&&W.y<floorY+.65){
        wetMask=wet*smoothstep(.8,.92,n.y);
        float macro=texture2D(grain,W.xz*.014).r-.31;
        float fine=texture2D(grain,W.xz*.053+vec2(.37,.19)).r-.31;
        puddle=smoothstep(-.06,.09,macro+fine*.38);
        shineK+=wetMask*(.28+.60*puddle);
        albedo*=1.-wetMask*(.08+.30*puddle);
      }
    #endif
    vec3 light=mix(lower,upper,clamp(.53+.47*n.y,0.,1.));
    vec3 highlight=vec3(0.);
    #ifdef ACTOR
      // A shallow convex response on an otherwise flat sprite and silhouette rim.
      vec2 uL=Ua-vec2(du.x,0.),uR=Ua+vec2(du.x,0.),uT=Ua+vec2(0.,du.y);
      float left=1.-(uL.x<rMin.x?0.:texture2D(tex,uL).a);
      float right=1.-(uR.x>=rMax.x?0.:texture2D(tex,uR).a);
      float top=1.-(uT.y>=rMax.y?0.:texture2D(tex,uT).a);
      vec3 edge=spriteRight*(right-left)+spriteUp*top;
      // A corner is one edge, even if two neighbours are transparent.
      edge*=inversesqrt(max(1.,dot(edge,edge)));
      vec3 an=.76*n+edge*.75+vec3(0.,.32,0.);
      n=an*inversesqrt(max(dot(an,an),1e-8));
      light=light*.57+actorLight*vec3(.76,.71,.78);
      // Tint the ink with the incoming light, including the directional
      // rim. An additive highlight washed out even the darkest outlines.
      light+=solar*vis*(.14+.6*max(0.,dot(n,sunDir))+.22*max(0.,dot(edge,sunDir)));
    #else
      light+=solar*vis*max(0.,ndl*.92+.08);
      highlight+=solar*vis*shine(n,v,sunDir,shineK);
      // Overcast sky/ambient Fresnel sheen and subtle rain-ripple breakup on wet paving.
      if(wetMask>.0){
        float ndv=clamp(dot(n,v),0.,1.);
        float omv=max(1.-ndv,0.);
        float fresnel=omv>1e-5?pow(omv,2.1):0.;
        float rip=sin(W.x*11.3+W.z*9.7-clock*6.5)*cos(W.x*8.1-W.z*12.4+clock*5.2);
        float micro=smoothstep(-.16,.18,grit+rip*.045*puddle);
        vec3 skyRefl=mix(upper,haze,.52)*(.70+.30*vis);
        float sheen=mix(.10+.16*micro,.42+.34*fresnel,puddle)*(.42+.58*fresnel);
        vec3 wn=n+vec3(grit*.18,0.,rip*.06-grit*.15)*(1.-puddle*.65);
        vec3 wetN=wn*inversesqrt(max(dot(wn,wn),1e-8));
        float skyLift=smoothstep(.04,.82,reflect(-v,wetN).y);
        highlight+=skyRefl*sheen*(.72+.58*skyLift)*wetMask;
      }
    #endif
    for(int i=0;i<LIGHTS;i++){
      vec3 delta=lamps[i].xyz-W;
      float rad=lamps[i].w;
      float ds=dot(delta,delta);
      if(ds>=rad*rad||rad<=.0)continue;
      vec3 l=delta*inversesqrt(max(.0001,ds));
      float dist=clamp(ds/max(rad*rad,1e-5),0.,1.);
      float invD=1.-dist;
      float att=invD*invD/(1.+dist*4.5);
      float cone=targets[i].w;
      if(cone>0.)att*=smoothstep(cone,min(1.,cone+.10),dot(-l,targets[i].xyz));
      vec3 flux=powers[i].rgb*att;
      #ifdef ACTOR
        light+=flux*(.08+.37*max(0.,dot(l,n))+.102*max(0.,dot(edge,l)));
      #else
        light+=flux*max(.0,.12+.88*dot(l,n));
        highlight+=flux*shine(n,v,l,shineK);
        // Street-light streaks on upward facing wet paving.
        if(wet>.0&&n.y>.9&&W.y<floorY+.45){
          float f=max(.0,1.-abs(l.x+v.x+grit*.45)*5.);
          highlight+=flux*(f*f*.23)*wet*smoothstep(-.05,.15,grit+.09);
        }
      #endif
    }
    #ifdef ACTOR
      if(sillTop.w>0.){
        vec3 spill=mix(sillBase.rgb,sillTop.rgb,smoothstep(.271,1.193,W.y-sillBase.w));
        light=mix(light,spill*(1.+.058*max(edge.y,0.)),sillTop.w);
      }
      light=min(light,vec3(2.25));
    #endif
    float emission=tuning.x<.0?-tuning.x*neon:tuning.x;
    vec3 rgb=albedo*(light+emission)+highlight;
    #ifdef SIGN_MAP
      if(tuning.y<-.9){
        float dark=smoothstep(.71,.98,neon);
        vec3 sunlit=map.rgb*(vec3(.49,.58,.72)+solar*.48)+vec3(.12,.14,.18);
        vec3 evening=map.rgb*vec3(.067,.122,.254)+vec3(.029,.04,.129);
        evening+=vec3(1.11,.637,.271)*smoothstep(.116,.24,map.r-map.b)*step(.85,map.r);
        rgb=mix(sunlit,evening,dark);
      }
    #endif
    #ifdef GLASS
      if(tuning.x<0.){
        float shine=clamp(-tuning.x*neon,0.,1.45);
        float mb=max(map.b,0.);
        vec3 warm=vec3(1.52,.755,.241)*(mb>1e-5?pow(mb,1.52):0.)+vec3(.32,.099,.011);
        rgb=mix(rgb,warm,min(1.,shine))+.5*warm*max(0.,shine-1.);
      }
    #endif
    #ifdef LEAF
      float green=max(dot(map.rgb,vec3(.3,.6,.1)),0.);
      rgb+=(green>1e-5?pow(green,1.72):0.)*solar*vis*.153;
    #endif
    #ifdef MIRROR_BALL
    if(party>.001){
      // A revolving pattern of softly focused spots. Angular projection
      // makes each spot stretch across the wall, props and folds of cloth.
      vec3 d=W-vec3(.02,1.456,-.366);
      float d2=dot(d,d);
      d*=inversesqrt(max(.001,d2));
      float rot=clock*.512;
      d.y+=.108*sin(rot)*d.z+.115*cos(rot)*d.x;
      float row=d.y*6.935+.261;
      vec2 q=vec2(atan(d.z,d.x)*4.774648+rot*4.774648+.39*floor(row),row);
      vec2 cell=floor(q);
      float k=fract(dot(cell,vec2(.16666667,.551)));
      float size=length(fract(q)-.5);
      float spot=(1.-smoothstep(.091,.158,size))*.956+(1.-smoothstep(.083,.267,size))*.107;
      vec3 hue=.52+.495*cos(6.28318*(k+vec3(.07,.39,.744))+.113*clock);
      float aperture=fract(dot(cell,vec2(.36666666667,.2186))+.297*sin(1.37*cell.y));
      float iris=step(.645,aperture)*smoothstep(.666,1.623,d2);
      vec3 glow=hue*hue*(spot*2.362*iris+.035);
      #ifdef ACTOR
        vec3 dark=rgb*vec3(.31,.354,.434)+glow*albedo*.367;
      #else
        vec3 dark=rgb*vec3(.032,.052,.077)+glow*(.135+.781*albedo)+albedo*min(2.,emission)*.168;
      #endif
      #ifdef ACTOR
        rgb=mix(rgb,dark,party*(1.-sillTop.w));
      #else
        rgb=mix(rgb,dark,party);
      #endif
    }
    #endif
    #ifdef SILVER_PANE
      float band=U.y-.264*U.x;
      float sheen=.011+.037*step(.6,band)*step(band,.725)+.029*step(.565,band)*step(band,.581);
      vec2 edge=min(U,1.-U)*vec2(.738,2.117);
      vec3 reflection=map.rgb*vec3(.637,.714,.761)+sheen*vec3(.76,.84,1.);
      rgb=mix(reflection*.57,reflection,smoothstep(.002,.048,min(edge.x,edge.y)));
    #endif
    float distanceToEye=length(cameraPosition-W);
    rgb=mix(rgb,haze,smoothstep(mist.x,mist.y,distanceToEye));
    rgb=vec3(
      (rgb.r>=0.&&rgb.r<=64.)?rgb.r:(rgb.r>64.?64.:0.),
      (rgb.g>=0.&&rgb.g<=64.)?rgb.g:(rgb.g>64.?64.:0.),
      (rgb.b>=0.&&rgb.b<=64.)?rgb.b:(rgb.b>64.?64.:0.)
    );
    float na=clamp(nearAlpha,0.,1.);
    gl_FragColor=vec4(rgb*na,na);
    #if defined(LEAF) && !defined(BLENDED)
      gl_FragColor.a*=leafSamples;
    #endif
  }
`
