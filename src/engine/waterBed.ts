/** Bed height relative to mean water level, in district metres. The quay,
 * bridge and island coordinates use the same datum as their collision
 * geometry. The underwater contours are authored for this game, not charts.
 * Do not use screen-space alpha here: the dry pedestrian tunnel lies below
 * the Sagami surface, and the concourses are beneath other parts of town. */
export type Waterside='inlet'|'strait'|'river'

export const bathymetry=/* glsl */`
  struct Bed {
    float depth;
    float edge;
    float sand;
    float surf;
    float shade;
    float sill;
    float stone;
  };
  float segment(vec2 p,vec2 a,vec2 b){
    vec2 u=p-a,d=b-a;
    return length(u-d*clamp(dot(d,u)/dot(d,d),0.,1.));
  }
  float rect(vec2 p,vec2 a,vec2 r){
    vec2 d=abs(p-a)-r;
    return length(max(d,0.))+min(max(d.x,d.y),0.);
  }
  float belt(float x,float r,float f){return 1.-smoothstep(r-f,r+f,abs(x));}
  float beachLip(float x){
    // Vertices of the sandbar mesh, including the shelf beside the wall.
    float z=mix(-36.39,-42.441,clamp((x+100.54)/6.179,0.,1.));
    z=mix(z,-44.287,clamp((x+94.361)/9.215,0.,1.));
    z=mix(z,-39.47,clamp((x+54.7)/4.86,0.,1.));
    return mix(z,-30.98,clamp((x+49.84)/5.709,0.,1.));
  }
  float archAxis(float z){
    float t=clamp((-31.24-z)/86.58,0.,1.);
    return -34.32-7.12*t*t*(3.-2.*t)+1.121*sin(3.141593*t);
  }
  Bed survey(vec2 a,float grain,vec3 sunRay){
    float x=a.x,z=a.y;
    Bed b=Bed(5.,40.,.5,0.,1.,0.,0.);
    #ifdef WATER_INLET
      // Flat sea wall, Seto promontory, timber pier, lock channel and the
      // five-sided fishing yard. At the wall: scattered armouring boulders
      // on a submerged sill, followed by the dredged navigation channel.
      float bank=rect(a,vec2(-6.908,.994),vec2(44.328,37.556));
      bank=min(bank,rect(a,vec2(-54.093,-47.87),vec2(2.858,13.3)));
      bank=min(bank,rect(a,vec2(-45.2,-47.92),vec2(6.25,1.31)));
      bank=min(bank,rect(a,vec2(-40.49,-47.924),vec2(1.541,2.373)));
      float spit=rect(a,vec2(51.145,.5),vec2(4.355,6.));
      bank=min(bank,spit);
      float edge=max(.002,bank);
      b.edge=edge;
      b.sand=smoothstep(1.18,4.93,edge)*.61+.091;
      float groove=smoothstep(1.25,4.5,edge);
      b.sill=1.-smoothstep(.37,.594,edge);
      b.depth=mix(.154,.334+.142*floor(max(0.,edge-.47)*2.57),smoothstep(.449,.547,edge));
      b.depth=mix(b.depth,1.73+1.967*smoothstep(2.,12.,edge),groove);
      b.depth+=.332*grain*smoothstep(.45,1.591,edge);
      b.stone=smoothstep(.34,.57,edge)*(1.-smoothstep(1.45,3.25,edge));
      b.shade=.67+.33*smoothstep(0.,.781,edge);
      if(abs(x-42.1)<7.&&abs(z-3.197)<4.1){
        b.shade*=1.-.45*belt(z-3.197,.35+1.68,.342);
        vec2 q=abs(a-vec2(42.2935,3.197))-vec2(3.3795,1.33);
        b.edge=min(b.edge,length(q)-.147);
      }
      // Shadows from the elevated line fall along the actual solar azimuth.
      float shadowZ=z+sunRay.z*6.27/max(.225,sunRay.y);
      b.shade*=1.-.298*belt(shadowZ+37.84,1.795,.82)*belt(x-16.,120.,2.);
    #elif defined(WATER_STRAIT)
      float beach=beachLip(x)-z;
      float cove=smoothstep(-100.54,-94.39,x)*(1.-smoothstep(-49.82,-44.146,x));
      if(x<=-44.131&&z>-79.&&x>=-100.54){
        b.surf=cove;
        b.edge=beach;
      }
      float river=abs(x+18.03);
      float dR=9.19-river;
      if(z>-30.72&&x> -29.12&&x< -7.43){
        b.edge=max(.001,dR);
        b.sand=.286+smoothstep(.5,2.52,dR)*.57;
        b.depth=.294+.392*clamp(dR,0.,6.2)+grain*.317;
        b.shade*=1.-.45*max(belt(z,2.472,.374),belt(z+9.,1.733,.474));
      }else{
        float dBank=segment(a,vec2(-37.397,-31.24),vec2(-29.96,-31.24));
        dBank=min(dBank,segment(a,vec2(-29.96,-31.24),vec2(-27.22,-27.682)));
        dBank=min(dBank,segment(a,vec2(-8.84,-28.394),vec2(6.443,-34.841)));
        dBank=min(dBank,segment(a,vec2(6.443,-34.841),vec2(20.384,-34.841)));
        dBank=min(dBank,segment(a,vec2(-74.51,-117.82),vec2(-27.,-117.82)));
        dBank=min(dBank,segment(a,vec2(-37.397,-31.24),vec2(-37.397,-18.119)));
        dBank=min(dBank,segment(a,vec2(-44.131,-30.98),vec2(-44.131,-18.119)));
        b.edge=min(b.edge,dBank);
        float shelf=clamp(dBank,0.,19.);
        b.depth=.311+.387*shelf+.39*grain*smoothstep(.1,3.,shelf);
        b.sand=.311+.487*smoothstep(1.04,4.,shelf);
        if(b.surf>.001){
          float h=max(0.,beach);
          b.depth=mix(b.depth,.114*h+.096*max(0.,h-3.79)+.117*grain*smoothstep(.01,2.57,h),b.surf);
          b.sand=mix(b.sand,.979-.177*smoothstep(3.,14.,h),b.surf);
        }
      }
      if(z< -30.3&&z> -118.1){
        float rel=x-archAxis(z);
        float t=clamp((-31.24-z)/86.58,0.,1.);
        float above=1.122+.276*t*t*(3.-2.*t)+.876*sin(3.141593*t);
        float s=rel+sunRay.x*above/max(.248,sunRay.y);
        b.shade*=1.-.389*max(belt(s,2.808,.393),belt(s+6.444,3.379,.412));
        vec2 offset=vec2(min(abs(abs(rel)-2.388),abs(abs(rel+6.444)-2.978)),
          mod(-31.24-z+3.09214,6.18428)-3.09214);
        b.edge=min(b.edge,length(offset)-.318);
      }
      b.stone=(1.-b.surf)*(1.-smoothstep(.6,2.482,b.edge));
    #else
      // Ochanomizu. The channel runs east. A narrow apron below the
      // dressed stone wall falls sharply into the darker, moving stem.
      float edge=max(.01,min(-31.9-z,z+55.361)-.203);
      b.edge=edge;
      b.depth=.247+.388*min(edge,5.61)+1.561*smoothstep(2.04,8.82,edge)+.219*grain*smoothstep(.27,1.811,edge);
      b.sill=1.-smoothstep(.482,.563,edge);
      b.sand=.102+.298*smoothstep(.542,2.416,edge);
      b.stone=1.-smoothstep(.31,2.944,edge);
      float shadowX=x+sunRay.x*11.18/max(.192,sunRay.y);
      b.shade=1.-.543*belt(shadowX,10.814,.615);
      b.shade*=1.-.184*belt(x,10.654,1.247);
      b.shade*=.47+.53*smoothstep(.00,1.746,edge);
    #endif
    b.depth=clamp(b.depth,.012,7.885);
    return b;
  }
`
