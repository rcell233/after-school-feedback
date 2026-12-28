import * as T from 'three'
import type {Look} from './lighting'
import {color} from './math'
import {colourLayer} from './colourPass'

const vert=`varying vec2 q;
void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`
const safeGlsl=/* glsl */`
vec3 safeColor(vec3 c){
  return vec3(
    (c.r>=0.&&c.r<=64.)?c.r:(c.r>64.?64.:0.),
    (c.g>=0.&&c.g<=64.)?c.g:(c.g>64.?64.:0.),
    (c.b>=0.&&c.b<=64.)?c.b:(c.b>64.?64.:0.)
  );
}
float safeAlpha(float a){return (a>=0.&&a<=1.)?a:(a>1.?1.:0.);}
`
const sample=/* glsl */`
varying vec2 q;
uniform sampler2D img,depthMap,foreground,frontZ;
uniform bool front;
uniform vec2 px,clip;
uniform float knee;
uniform vec2 nearBand;
${safeGlsl}
// Integrate contact shading over the four source texels of a half-size
// pixel. Each has its own physical depth, so the lip of a tread cannot
// suddenly switch the entire kernel to the next step. Use a fixed disk.
float contactZ(vec2 uv){
  float z=textureLod(depthMap,clamp(uv,vec2(0.),vec2(1.)),0.).r;
  return clip.x*clip.y/max(clip.y-z*(clip.y-clip.x),1e-4);
}
// The 1/3-size lens source stores near focus coverage in alpha. Each
// pixel integrates its own 3x3 source footprint before mip generation.
// A thin wire contributes only the area it covers, even during a pan.
float nearCoverage(vec2 uv){
  float sum=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    float d=contactZ(uv+vec2(float(x),float(y))*px/1.15);
    sum+=smoothstep(0.,nearBand.y,nearBand.x-d);
  }
  return sum/9.;
}
float contact(vec2 uv){
  float sum=0.;
  for(int c=0;c<4;c++){
    vec2 at=uv+px*vec2(c%2==0?-.5:.5,c<2?-.5:.5);
    float d=contactZ(at);
    vec2 radius=clamp(14./max(d,.1),.55,2.5)*vec2(px.x/px.y,1.);
    vec2 p=vec2(.6,.8);
    float o=0.;
    for(int i=0;i<PAIRS;i++){
      float m=(float(i)+.85)/float(PAIRS);
      p=mat2(-.73737,.67549,-.67549,-.73737)*p;
      vec2 j=p*(.004+.015*m)*radius;
      float f=d-contactZ(at+j),b=d-contactZ(at-j),a=max(f,b);
      float edge=smoothstep(.012,.12,a)*smoothstep(.0,.15,f+b);
      o+=edge*(1.-smoothstep(.24,.95,a));
    }
    sum+=min(.43,.54*o/float(PAIRS));
  }
  return 1.-sum*.25;
}
float luma(vec3 c){return max(dot(c,vec3(.299,.587,.114)),0.);}
vec3 fetch(vec2 uv){
  vec2 suv=clamp(uv,vec2(0.),vec2(1.));
  vec3 s=safeColor(texture2D(img,suv).rgb);
  if(front){
    float f=clamp(textureLod(frontZ,suv,0.).r,0.,1.);
    if(f<.99998){
      float d=clamp(textureLod(depthMap,suv,0.).r,0.,1.);
      float nz=clip.x*clip.y/max(clip.y-f*(clip.y-clip.x),1e-4);
      float bz=clip.x*clip.y/max(clip.y-d*(clip.y-clip.x),1e-4);
      if(nz<bz+.001){
        vec4 l=texture2D(foreground,suv);
        float la=safeAlpha(l.a);
        s=s*(1.-la)+safeColor(l.rgb);
      }
    }
  }
  if(knee>.5){
    float peak=max(max(s.r,s.g),s.b);
    float w=smoothstep(.82,1.88,peak)*.88+.012;
    // Soft shoulder keeps hot golden/white text headers crisp while preserving rich neon glow.
    float cap=peak>1e-4?(1.58*peak/(peak+1.15))/peak:0.;
    s*=w*cap;
  }
  return safeColor(s);
}
void main(){
  // 13-tap Jimenez downsample with Karis weighting on the bloom prefilter pass.
  vec3 a=fetch(q+vec2(-2.,2.)*px),b=fetch(q+vec2(0.,2.)*px),c=fetch(q+vec2(2.,2.)*px);
  vec3 d=fetch(q+vec2(-1.,1.)*px),e=fetch(q+vec2(1.,1.)*px);
  vec3 f=fetch(q+vec2(-2.,0.)*px),g=fetch(q),h=fetch(q+vec2(2.,0.)*px);
  vec3 i=fetch(q+vec2(-1.,-1.)*px),j=fetch(q+vec2(1.,-1.)*px);
  vec3 k=fetch(q+vec2(-2.,-2.)*px),l=fetch(q+vec2(0.,-2.)*px),m=fetch(q+vec2(2.,-2.)*px);
  vec3 g0=(d+e+i+j)*.25;
  vec3 g1=(a+b+f+g)*.25,g2=(b+c+g+h)*.25,g3=(f+g+k+l)*.25,g4=(g+h+l+m)*.25;
  vec3 outCol;
  if(knee>.5){
    float w0=.5/(1.+luma(g0));
    float w1=.125/(1.+luma(g1)),w2=.125/(1.+luma(g2)),w3=.125/(1.+luma(g3)),w4=.125/(1.+luma(g4));
    outCol=(g0*w0+g1*w1+g2*w2+g3*w3+g4*w4)/max(w0+w1+w2+w3+w4,1e-4);
  }else{
    outCol=g0*.5+(g1+g2+g3+g4)*.125;
  }
  // Only the first bloom reduction carries contact shading. The
  // independent lens reduction shares this program, not its alpha.
  float field=knee>.5?contact(q):nearBand.y>0.?nearCoverage(q):1.;
  gl_FragColor=vec4(safeColor(outCol),field);
}`
const upsample=/* glsl */`
varying vec2 q;
uniform sampler2D img;
uniform vec2 px;
uniform float gain;
${safeGlsl}
vec3 tap(vec2 uv){return safeColor(texture2D(img,clamp(uv,vec2(0.),vec2(1.))).rgb);}
void main(){
  // 9-tap 3x3 tent filter eliminates boxy bilinear edges across bloom mips.
  vec3 c=tap(q)*4.;
  c+=(tap(q+vec2(px.x,0.))+tap(q-vec2(px.x,0.))+
      tap(q+vec2(0.,px.y))+tap(q-vec2(0.,px.y)))*2.;
  c+=tap(q+vec2(px.x,px.y))+tap(q+vec2(-px.x,px.y))+
     tap(q+vec2(px.x,-px.y))+tap(q+vec2(-px.x,-px.y));
  // Additive upsampling must preserve contact in the destination alpha.
  gl_FragColor=vec4(safeColor(c*(gain/16.)),0.);
}`
const lens=/* glsl */`
varying vec2 q;
uniform sampler2D img,softMap,depthMap,halo,foreground,frontZ,insideView;
uniform float insideWeight;
uniform bool front;
uniform vec2 px,clip;
uniform float focus,sharp,falloff,blur,farBlur,vignette,bloom,exposure,clock,panic,aspect;
uniform vec3 tint;
${safeGlsl}
float zAt(vec2 v){
 float z=clamp(textureLod(depthMap,clamp(v,vec2(0.),vec2(1.)),0.).r,0.,1.);
 return clip.x*clip.y/max(clip.y-z*(clip.y-clip.x),1e-4);
}
float hash(vec2 co){
  vec3 p3=fract(vec3(co.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
const mat2 angle=mat2(-.73737,.67549,-.67549,-.73737);
float coc(float d){
 float a=d-focus;
 // Separate falloff on the foreground and the far side of the stage.
 return smoothstep(sharp,sharp+falloff*(a<0.?5.4:8.4),abs(a))*(a<0.?1.:farBlur);
}
float ambientOcclusion(vec2 v){
  // Tent filter contact only. Keep the sprite, its cutout and railing
  // depth intact even when they fall inside the same filter footprint.
  vec2 j=vec2(px.x,-px.y);
  return .25*(textureLod(halo,v+px,0.).a+textureLod(halo,v-px,0.).a+
              textureLod(halo,v+j,0.).a+textureLod(halo,v-j,0.).a);
}
// Keep the kernel fixed as the camera glides. A screen-space random
// rotation makes narrow lines change brightness even after defocusing.
// Estimate the footprint of a disk tap in pixels of the prefiltered map.
vec3 tapLens(vec2 uv,float level,float soft){
  vec3 c=vec3(0.);
  if(soft<1.)c=safeColor(textureLod(img,uv,0.).rgb);
  if(soft>0.)c=mix(c,safeColor(textureLod(softMap,uv,level).rgb),soft);
  return c;
}
vec3 optics(vec2 v,float d,float k){
 vec2 cv=clamp(v,vec2(0.),vec2(1.));
 float r=blur*k*.013;
 float footprint=r/px.y;
 float soft=smoothstep(1.1,4.9,footprint);
 float level=log2(max(1.,footprint/(2.3*sqrt(float(SAMPLES)))));
 vec3 col=tapLens(cv,level,soft);
 if(footprint>.025){
   float gain=1.;
   vec2 p=vec2(.946,.324);
   for(int i=0;i<SAMPLES;i++){
     p=angle*p;
     vec2 j=p*r*vec2(1./aspect,1.)*sqrt((float(i)+.5)/float(SAMPLES));
     vec2 uvj=clamp(v+j,vec2(0.),vec2(1.));
     vec3 s=tapLens(uvj,level,soft);
     // Exclude sharp foreground details from the far disk.
     float f=1.-.91*smoothstep(.12,1.6,d-zAt(uvj))*step(focus,d);
     float w=f*(1.+min(2.,max(max(s.r,s.g),s.b))*.48);
     col+=s*w;gain+=w;
   }
   col/=max(gain,1e-4);
 }
 if(k<.72&&d<clip.y-.4)col*=mix(ambientOcclusion(cv),1.,smoothstep(.0,.72,k));
 return safeColor(col);
}
// A blurred foreground silhouette extends beyond the centre depth
// sample. Integrate the colours already in the lens pyramid on both
// sides of that edge. The small footprint catches the gaps between
// two fine cables and the larger one follows a solid eave or canopy.
// This is optical colour only, after resolving all physical visibility.
float softenNearRim(inout vec3 c,vec2 v,float d,float k){
  float radius=blur*.013;
  if(radius<1.5*px.y)return 0.;
  float nearK=d<focus?k:0.;
  float level=log2(max(1.,radius/(5.65*px.y)));
  vec2 x=radius*.359*vec2(1./aspect,1.);
  vec2 y=vec2(x.x,-x.y);
  vec4 wide=.25*(textureLod(softMap,v+x,level)+textureLod(softMap,v-x,level)
                 +textureLod(softMap,v+y,level)+textureLod(softMap,v-y,level));
  vec4 fine=textureLod(softMap,v,.56);
  float thin=1.-smoothstep(.08,.34,wide.a);
  float rim=max(smoothstep(.084,.546,wide.a-nearK),smoothstep(.03,.41,fine.a-nearK));
  rim=max(rim,smoothstep(.35,.76,nearK)*thin);
  c=mix(c,safeColor(mix(wide.rgb,fine.rgb,thin*.58)),rim);
  return rim;
}
vec3 curve(vec3 x){
  x=safeColor(x);
  // Knee keeps darks transparent and limits high-saturation whites.
  vec3 soft=x*(1.22+.20*x)/(1.+.93*x+.12*x*x);
  vec3 film=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
  vec3 result=mix(soft,film,.43);
  float y=dot(result,vec3(.238,.69,.072));
  result=mix(vec3(y),result,1.095);
  float invY=1.-clamp(y,0.,1.);
  result+=vec3(.0035,.0026,.008)*(invY*invY*invY);
  return max(result,vec3(0.));
}
void main(){
 vec2 coord=q-.5;
 float len=length(coord)*1.4142;
 vec2 v=q;
 if(panic>0.){
   v.x+=panic*.011*sin(v.y*45.+clock*30.)*(.4+hash(vec2(floor(v.y*70.),floor(clock*18.))));
 }
 float d=zAt(v);
 float k=coc(d);
 vec3 c=optics(v,d,k);
 float rim=softenNearRim(c,v,d,k);
 vec2 fringe=(.0016*len*len+.012*panic)*coord*vec2(1./aspect,1.);
 vec3 frR=safeColor(texture2D(img,clamp(v+fringe,vec2(0.),vec2(1.))).rgb);
 vec3 frB=safeColor(texture2D(img,clamp(v-fringe,vec2(0.),vec2(1.))).rgb);
 // Never reintroduce unfiltered rails into a defocused frame. Ease the
 // lens fringe out over the first few pixels of the circle of confusion.
 float fringeGain=.62*(1.-smoothstep(.3,2.8,blur*k*.013/px.y));
 c.rb=mix(c.rb,vec2(frR.r,frB.b),mix(fringeGain*(1.-rim),.92*(1.-k),panic));
 if(front){
   float f=clamp(texture2D(frontZ,v).r,0.,1.);
   if(f<.99998){
     float nearDepth=clip.x*clip.y/max(clip.y-f*(clip.y-clip.x),1e-4);
     if(nearDepth<d+.001){
       float k2=coc(nearDepth);
       vec4 rawL=texture2D(foreground,v);
       vec4 l=vec4(safeColor(rawL.rgb),safeAlpha(rawL.a));
       float r=.015*blur*k2;
       vec2 dir=vec2(.7071,-.7071);
       // Premultiplied colours prevent halos even at a moving roof edge.
       if(k2>.016){
         vec4 sum=l;
         float gain=1.;
         for(int j=0;j<12;j++){
           dir=angle*dir;
           vec2 b=clamp(v+dir*vec2(1./aspect,1.)*r*sqrt((float(j)+.5)/12.),vec2(0.),vec2(1.));
           vec4 rawS=textureLod(foreground,b,0.);
           vec4 s=vec4(safeColor(rawS.rgb),safeAlpha(rawS.a));
           float w=1.+smoothstep(.75,2.2,max(max(s.r,s.g),s.b))*.42*s.a;
           sum+=s*w;gain+=w;
         }
         // A nearly clear pixel cannot borrow the opacity of an
         // adjacent mullion just because it has acquired a depth value.
         l=mix(l,sum/max(gain,1e-4),smoothstep(.001,.074,l.a));
       }
       c=c*(1.-safeAlpha(l.a))+safeColor(l.rgb);
     }
   }
 }
 vec3 h=safeColor(texture2D(halo,v).rgb)*.155;
 c=safeColor(c+h*bloom);
 c*=tint;
 c*=1.-vignette*smoothstep(.28,1.06,len);
 c=curve(c*exposure);
 c=mix(c,c.brg,.21*panic);
 c=clamp(pow(max(vec3(0.),c),vec3(.454545)),0.,1.);
 if(insideWeight>0.)c=mix(c,textureLod(insideView,q,0.).rgb,insideWeight);
 float luma=dot(c,vec3(.299,.587,.114));
 gl_FragColor=vec4(c,luma);
}`
const fxaa=/* glsl */`
varying vec2 q;
uniform sampler2D img;
uniform vec2 px;
uniform float clock,grain,previousWeight;
uniform sampler2D previousShot;
float hash(vec2 co){
  vec3 p3=fract(vec3(co.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
void main(){
  vec4 m=texture2D(img,q);
  float lM=m.a;
  float lN=texture2D(img,q+vec2(0.,px.y)).a;
  float lS=texture2D(img,q-vec2(0.,px.y)).a;
  float lE=texture2D(img,q+vec2(px.x,0.)).a;
  float lW=texture2D(img,q-vec2(px.x,0.)).a;
  float lMin=min(lM,min(min(lN,lS),min(lE,lW)));
  float lMax=max(lM,max(max(lN,lS),max(lE,lW)));
  float range=lMax-lMin;
  vec3 col=m.rgb;
  // Luminance-thresholded edge AA smooths thin wires/trusses/railings while preserving crisp 48x48 sprites.
  float edgeStart=max(.032,lMax*.079);
  if(range>edgeStart){
    float lNW=texture2D(img,q+vec2(-px.x,px.y)).a;
    float lNE=texture2D(img,q+vec2(px.x,px.y)).a;
    float lSW=texture2D(img,q+vec2(-px.x,-px.y)).a;
    float lSE=texture2D(img,q+vec2(px.x,-px.y)).a;
    float lNS=lN+lS,lEW=lE+lW;
    float lNWNE=lNW+lNE,lSWSE=lSW+lSE,lNWSW=lNW+lSW,lNESE=lNE+lSE;
    float edgeH=abs(-2.*lW+lNWSW)+abs(-2.*lM+lNS)*2.+abs(-2.*lE+lNESE);
    float edgeV=abs(-2.*lS+lSWSE)+abs(-2.*lM+lEW)*2.+abs(-2.*lN+lNWNE);
    bool horz=edgeH>=edgeV;
    float l1=horz?lS:lW;
    float l2=horz?lN:lE;
    float g1=abs(l1-lM),g2=abs(l2-lM);
    float stepLen=horz?px.y:px.x;
    float lAvg;
    if(g1>=g2){stepLen=-stepLen;lAvg=.5*(l1+lM);}
    else{lAvg=.5*(l2+lM);}
    float gradScaled=.25*max(g1,g2);
    vec2 cur=q;
    if(horz)cur.y+=stepLen*.5;else cur.x+=stepLen*.5;
    vec2 off=horz?vec2(px.x,0.):vec2(0.,px.y);
    vec2 uv1=cur-off,uv2=cur+off;
    float e1=texture2D(img,uv1).a-lAvg;
    float e2=texture2D(img,uv2).a-lAvg;
    bool r1=abs(e1)>=gradScaled,r2=abs(e2)>=gradScaled;
    for(int i=0;i<6;i++){
      if(r1&&r2)break;
      float s=i<2?1.:i<4?1.5:2.;
      if(!r1){uv1-=off*s;e1=texture2D(img,uv1).a-lAvg;r1=abs(e1)>=gradScaled;}
      if(!r2){uv2+=off*s;e2=texture2D(img,uv2).a-lAvg;r2=abs(e2)>=gradScaled;}
    }
    float d1=horz?(q.x-uv1.x):(q.y-uv1.y);
    float d2=horz?(uv2.x-q.x):(uv2.y-q.y);
    bool dir1=d1<d2;
    float dMin=min(d1,d2);
    float span=max(d1+d2,1e-5);
    float edgeOff=.5-dMin/span;
    bool centerSmall=lM<lAvg;
    bool good=(dir1?e1<0.:e2<0.)!=centerSmall;
    float finalOff=good?edgeOff:0.;
    // Conservative subpixel cap avoids softening 48x48 sprite details while taming subpixel wire shimmer.
    float lSub=(2.*(lNS+lEW)+lNWNE+lSWSE)/12.;
    float sub1=clamp(abs(lSub-lM)/max(range,1e-4),0.,1.);
    float sub2=(-2.*sub1+3.)*sub1*sub1;
    float subOff=sub2*sub2*.42;
    finalOff=max(finalOff,subOff);
    vec2 finalUv=q;
    if(horz)finalUv.y+=finalOff*stepLen;else finalUv.x+=finalOff*stepLen;
    col=mix(col,texture2D(img,finalUv).rgb,smoothstep(edgeStart,edgeStart*2.,range));
  }
  if(previousWeight>0.)col=mix(col,texture2D(previousShot,q).rgb,previousWeight);
  col+=(hash(gl_FragCoord.xy+floor(clock*14.))-.5)*grain;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`
function target(depth=false){
  return new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:depth,...(depth?{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)}:{})})
}
// Resolve each nearest surface exactly once. Switching the blend mode of
// the walking geometry when a distant room faded used to accumulate both
// sides of every board, wire and glass mullion in front of the camera.
const resolveSections=/* glsl */`
varying vec2 q;
uniform sampler2D room,roomZ,part,partZ,solidZ,under,underZ;
uniform bool hasRoom,hasUnder;
// Defocus is approximately linear in reciprocal distance. Mix post-
// projection depths using the contribution each surface actually makes.
// This depth is used only by bloom and defocus after solid occlusion.
float focusDepth(float front,float rear,float a,float total){
  return mix(rear,front,clamp(a/max(total,.0001),0.,1.));
}
void main(){
  ivec2 uv=ivec2(gl_FragCoord.xy);
  float a=hasRoom?texelFetch(roomZ,uv,0).r:1.;
  float b=texelFetch(partZ,uv,0).r;
  float z=texelFetch(solidZ,uv,0).r;
  vec4 base=a<=z&&a<1.?texelFetch(room,uv,0):vec4(0.);
  vec4 moving=b<=z&&b<1.?texelFetch(part,uv,0):vec4(0.);
  vec4 deeper=vec4(0.);
  float d=1.;
  if(hasUnder&&moving.a>.0){
    d=texelFetch(underZ,uv,0).r;
    if(d<=z&&d<1.)deeper=texelFetch(under,uv,0);
  }
  // The room can be in front of a second, independent assembly, e.g.
  // a retreating station platform in front of a tunnel. A faint room
  // occupies only its own coverage, never a complete depth interval.
  // Keep rear faces of the same assembly from accumulating opacity.
  float depth=b,weight=moving.a;
  if(a<b){
    moving+=deeper*max(0.,1.-moving.a/max(deeper.a,.0001));
    depth=focusDepth(b,d,weight,moving.a);
    moving=base+moving*max(0.,1.-base.a/max(moving.a,.0001));
    depth=focusDepth(a,depth,base.a,moving.a);
  }else if(a<d){
    moving+=base*(1.-clamp(moving.a,0.,1.));
    depth=focusDepth(b,a,weight,moving.a);
    weight=moving.a;
    moving+=deeper*max(0.,1.-moving.a/max(deeper.a,.0001));
    depth=focusDepth(depth,d,weight,moving.a);
  }else{
    moving+=deeper*max(0.,1.-moving.a/max(deeper.a,.0001));
    depth=focusDepth(b,d,weight,moving.a);
    weight=moving.a;
    moving+=base*(1.-clamp(moving.a,0.,1.));
    depth=focusDepth(depth,a,weight,moving.a);
  }
  gl_FragDepth=depth;
  gl_FragColor=moving;
}`
const lensSamples=(quality:number)=>({SAMPLES:[8,16,26][quality]})
const contactSamples=(quality:number)=>({PAIRS:[2,4,6][quality]})
export class Lens {
  beauty=target(true)
  nearField=target(true)
  // Resolve single and overlapping exposures against the same solid
  // depth before the blur kernel runs. A room entering the frustum must
  // not change which hidden pixels contribute to a reflection or halo.
  private combined=false
  private insideView?:T.WebGLRenderTarget
  private firstView=false
  /** Both sides of a threshold use this frame's camera, depth, actors
   * and lighting. Blend once after grading. No history, so an immediate
   * reversal cannot trail a previous pose or borrow the wall's focus. */
  threshold(exterior:number,draw:(closed:boolean)=>void){
    const u=this.finish.uniforms
    const inside=this.insideView??=this.graded.clone()
    inside.setSize(this.graded.width,this.graded.height)
    this.firstView=true
    try{
      draw(false)
      this.firstView=false
      u.insideView.value=inside.texture
      u.insideWeight.value=1-exterior
      draw(true)
    }finally{
      this.firstView=false
      u.insideWeight.value=0
      u.insideView.value=null
    }
  }
  private rooms=target(true)
  private parts=target(true)
  private under=target(true)
  private resolve=new T.ShaderMaterial({
    vertexShader:vert,fragmentShader:resolveSections,
    uniforms:{room:{value:this.rooms.texture},roomZ:{value:this.rooms.depthTexture},
      part:{value:this.parts.texture},partZ:{value:this.parts.depthTexture},
      under:{value:this.under.texture},underZ:{value:this.under.depthTexture},
      hasRoom:{value:false},hasUnder:{value:false},solidZ:{value:this.beauty.depthTexture}},
    blending:T.NoBlending,depthFunc:T.AlwaysDepth
  })
  sectionTargets(room:boolean,moving:boolean,under:boolean){
    const combined=this.combined=moving||room
    const separate=moving&&room
    // WebGL binds samplers even if a uniform condition skips their reads.
    // Never let an idle depth attachment allocate at its previous size.
    const u=this.resolve.uniforms
    u.hasRoom.value=separate
    u.hasUnder.value=under
    u.room.value=separate?this.rooms.texture:null
    u.roomZ.value=separate?this.rooms.depthTexture:null
    u.under.value=under?this.under.texture:null
    u.underZ.value=under?this.under.depthTexture:null
    for(const shader of [this.reduce,this.finish]){
      shader.uniforms.frontZ.value=combined?this.nearField.depthTexture:null
      shader.uniforms.foreground.value=combined?this.nearField.texture:null
    }
    if(!combined)return [this.nearField,this.nearField,this.under]
    return [separate?this.rooms:this.parts,this.parts,this.under]
  }
  graded=new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType,depthBuffer:false})
  // Keep one already graded frame for a deliberate change of staging
  // (a group portrait). Movement and room seams never use this path.
  private previousShot?:T.WebGLRenderTarget
  private heldAt=-Infinity
  private holdTime=.45
  hold(time:number,duration=.45){
    if(this.heldAt===time)return
    const next=this.previousShot??this.graded.clone()
    next.setSize(this.graded.width,this.graded.height)
    this.previousShot=this.graded
    this.graded=next
    this.aa.uniforms.img.value=this.graded.texture
    this.aa.uniforms.previousShot.value=this.previousShot.texture
    this.heldAt=time
    this.holdTime=duration
  }
  resume(){this.heldAt=-Infinity}
  soft=target()
  pyramid=[target(),target(),target(),target(),target(),target()]
  cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial())
  reduce:T.ShaderMaterial
  up=new T.ShaderMaterial({vertexShader:vert,fragmentShader:upsample,
    uniforms:{img:{value:null},px:{value:new T.Vector2()},gain:{value:1}},
    depthTest:false,depthWrite:false,transparent:true,
    blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor})
  finish:T.ShaderMaterial
  aa:T.ShaderMaterial
  effects=true
  constructor(public quality:number){
    const u=this.pyramid
    this.soft.texture.minFilter=T.LinearMipmapLinearFilter
    this.soft.texture.generateMipmaps=true
    this.reduce=new T.ShaderMaterial({vertexShader:vert,fragmentShader:sample,
      defines:contactSamples(quality),
      uniforms:{
        img:{value:null},depthMap:{value:this.beauty.depthTexture},
        foreground:{value:this.nearField.texture},frontZ:{value:this.nearField.depthTexture},
        front:{value:false},clip:{value:new T.Vector2()},px:{value:new T.Vector2()},knee:{value:0},nearBand:{value:new T.Vector2()}
      },depthTest:false,depthWrite:false})
    this.finish=new T.ShaderMaterial({
      defines:lensSamples(quality),
      vertexShader:vert,fragmentShader:lens,
      uniforms:{
        front:{value:false},foreground:{value:this.nearField.texture},frontZ:{value:this.nearField.depthTexture},
        insideView:{value:null},insideWeight:{value:0},
        img:{value:this.beauty.texture},softMap:{value:this.soft.texture},depthMap:{value:this.beauty.depthTexture},
        px:{value:new T.Vector2()},clip:{value:new T.Vector2()},focus:{value:0},sharp:{value:2},falloff:{value:1},
        blur:{value:1},farBlur:{value:.82},exposure:{value:1},tint:{value:new T.Color()},vignette:{value:.38},
        halo:{value:u[0].texture},
        clock:{value:0},bloom:{value:.35},panic:{value:0},aspect:{value:1.78}
      },depthWrite:false,depthTest:false
    })
    this.aa=new T.ShaderMaterial({
      vertexShader:vert,fragmentShader:fxaa,
      uniforms:{img:{value:this.graded.texture},px:{value:new T.Vector2()},clock:{value:0},grain:{value:.009},
        previousShot:{value:null},previousWeight:{value:0}},
      depthWrite:false,depthTest:false
    })
    this.quad.material.dispose()
    this.quad.frustumCulled=false
  }
  setQuality(quality:number){
    this.quality=quality
    this.reduce.defines=contactSamples(quality)
    this.reduce.needsUpdate=true
    this.finish.defines=lensSamples(quality)
    this.finish.needsUpdate=true
  }
  resize(w:number,h:number){
    // setSize updates the colour attachment immediately. Mirror that
    // size on the depth descriptor before the first material can bind it.
    // GPU storage for inactive sections is still allocated on first use.
    for(const rt of [this.beauty,this.nearField,this.rooms,this.parts,this.under]){
      if(rt.width===w&&rt.height===h)continue
      rt.setSize(w,h)
      const depth=rt.depthTexture!
      depth.image.width=w
      depth.image.height=h
      depth.needsUpdate=true
    }
    this.resume()
    this.graded.setSize(w,h)
    this.soft.setSize(Math.max(2,Math.ceil(w/3)),Math.max(2,Math.ceil(h/3)))
    for(let i=0;i<this.pyramid.length;i++){
      const s=[2,4,8,16,32,64][i]
      this.pyramid[i].setSize(Math.max(2,Math.ceil(w/s)),Math.max(2,Math.ceil(h/s)))
    }
    this.finish.uniforms.px.value.set(1/w,1/h)
    this.finish.uniforms.aspect.value=w/h
    this.aa.uniforms.px.value.set(1/w,1/h)
  }
  render(r:T.WebGLRenderer,scene:T.Scene,c:T.PerspectiveCamera,at:number,look:Look,time:number,panic:number,layers:{scene:T.Scene,followCamera:T.PerspectiveCamera}[],composed=false,backdrop?:T.Scene,grade?:T.Color,front:readonly {draw(target:T.WebGLRenderTarget,fading:readonly T.WebGLRenderTarget[],last:boolean):void}[]=[]){
    r.setRenderTarget(this.beauty)
    if(!composed){
      // Draw every layer through its own rigid view, in physical order.
      // The current controller's layer need not be the first to draw.
      if(backdrop){colourLayer(r,this.beauty,backdrop,c,!layers.length);r.clearDepth()}
      else r.clear()
      const auto=r.autoClear
      r.autoClear=false
      try{
        for(const [i,layer] of layers.entries()){
          colourLayer(r,this.beauty,layer.scene,layer.scene===scene?c:layer.followCamera,i===layers.length-1&&!front.length)
        }
      }finally{r.autoClear=auto}
    }
    if(front.length){
      // A wall that is fading in front of it goes as well.
      const {hasRoom,hasUnder}=this.resolve.uniforms,fading=this.combined?[this.parts]:[],auto=r.autoClear
      if(this.combined&&hasRoom.value)fading.push(this.rooms)
      if(this.combined&&hasUnder.value)fading.push(this.under)
      r.setRenderTarget(this.beauty);r.autoClear=false
      try{front.forEach((f,i)=>f.draw(this.beauty,fading,i===front.length-1))}finally{r.autoClear=auto}
    }
    if(this.combined){
      // A stable but dissolving room behind an opaque pedestrian must not
      // leak through a nearer fading awning. Test against the finished depth.
      r.setRenderTarget(this.nearField)
      this.quad.material=this.resolve
      r.render(this.quad,this.cam)
    }
    const ru=this.reduce.uniforms
    this.quad.material=this.reduce
    ru.img.value=this.beauty.texture
    ru.knee.value=0;ru.front.value=false
    ru.clip.value.set(c.near,c.far)
    ru.nearBand.value.set(at-look.focus,this.effects?5.4*look.falloff:0)
    ru.px.value.set(1.15/this.beauty.width,1.15/this.beauty.height)
    r.setRenderTarget(this.soft)
    r.render(this.quad,this.cam)
    const hasFront=!!this.finish.uniforms.front.value
    ru.nearBand.value.set(0,0)
    let last=this.beauty
    for(const a of this.pyramid){
      const first=last===this.beauty
      ru.img.value=last.texture;ru.knee.value=first?1:0;ru.front.value=first&&hasFront
      ru.px.value.set(1/last.width,1/last.height)
      r.setRenderTarget(a)
      r.render(this.quad,this.cam)
      last=a
    }
    // Progressive 3x3 tent upsample back up the bloom pyramid.
    this.quad.material=this.up
    const uu=this.up.uniforms
    r.autoClear=false
    for(let i=this.pyramid.length-1;i>0;i--){
      const src=this.pyramid[i],dst=this.pyramid[i-1]
      uu.img.value=src.texture
      uu.px.value.set(1.15/src.width,1.15/src.height)
      uu.gain.value=i===1?1.85:.88
      r.setRenderTarget(dst)
      r.render(this.quad,this.cam)
    }
    r.autoClear=true
    this.quad.material=this.finish
    const u=this.finish.uniforms
    u.clock.value=time;u.clip.value.set(c.near,c.far)
    u.focus.value=at;u.sharp.value=look.focus;u.falloff.value=look.falloff;u.farBlur.value=look.farBlur??.82;u.blur.value=this.effects?look.blur:0
    u.exposure.value=look.exposure;u.vignette.value=look.vignette*(this.effects?1:.45)
    u.bloom.value=look.bloom*(this.effects?1:.4)
    u.tint.value.copy(grade??color(look.tint));u.panic.value=this.effects?panic:0
    r.setRenderTarget(this.firstView?this.insideView!:this.graded)
    r.render(this.quad,this.cam)
    if(this.firstView)return
    this.quad.material=this.aa
    const au=this.aa.uniforms
    au.clock.value=time;au.grain.value=this.effects?.006:0
    au.previousWeight.value=1-T.MathUtils.smoothstep(time-this.heldAt,0,this.holdTime)
    r.setRenderTarget(null)
    r.render(this.quad,this.cam)
  }
  dispose(){
    for(const pass of [this.rooms,this.parts,this.under,this.nearField]){
      pass.depthTexture?.dispose();pass.dispose()
    }
    this.resolve.dispose()
    this.beauty.depthTexture?.dispose();this.beauty.dispose()
    this.insideView?.dispose();this.previousShot?.dispose();this.graded.dispose();this.soft.dispose();this.pyramid.forEach(p=>p.dispose())
    this.reduce.dispose();this.up.dispose();this.finish.dispose();this.aa.dispose();this.quad.geometry.dispose()
  }
}
