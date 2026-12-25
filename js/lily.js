// The flowers: the lily from the original picture, always in full bloom. Light, shade and movement are live.
// Units are pixels of the original picture (a plant is 436 by 752)
const BLOOMS = [
  { T: 'ba', b: [24, 12, 450, 755], c: [262, 235], j: [308, 292] },
  { T: 'bb', b: [8, 364, 368, 755], c: [196, 485], j: [222, 528] },
];
const V_PLANT =
  HEAD +
  `in vec2 a;uniform vec2 R,C,J,O;uniform vec4 box;uniform float S,flip,bend,t,wob,fy,ph;out vec2 v,w,f;out float dn;
void main(){v=a;vec2 u=mix(box.xy,box.zw,a);f=(u-C)/115.;dn=u.y;float r=distance(u,C),stem=smoothstep(J.y-12.,J.y+90.,u.y);
 // the head nods on its stem; the threads drift, the petals hardly move
 float g=(sin(t*.75+ph)*.013+bend*.45)*(1.-stem),s=sin(g),k=cos(g);u=J+mat2(k,s,-s,k)*(u-J);
 float h=smoothstep(95.,215.,r)*(1.-stem);u+=vec2(sin(t*1.15+u.y*.018+ph)*3.2+wob*46.,sin(t*.9+u.x*.02+ph)*2.4+wob*10.)*h;
 float q=clamp((752.-u.y)/752.,0.,1.2);vec2 p=O+vec2(flip>.5?436.-u.x:u.x,u.y)*S;p.x+=bend*q*q*752.*S;f.x*=flip>.5?-1.:1.;w=p;gl_Position=vec4(p.x/R.x*2.-1.,(1.-p.y/R.y*2.)*fy,0,1);}`;
const F_PLANT =
  HEAD +
  `in vec2 v,w,f;in float dn;out vec4 o;uniform sampler2D T;uniform vec4 L,L2;uniform vec3 G;uniform vec2 C,J,O,px;uniform float S,flip,reach,amb,mode,alpha;
float hgt(vec2 u){vec4 c=texture(T,u,1.6);return dot(c.rgb,vec3(.45,.40,.15));}
void main(){vec4 c=texture(T,v,-.6);if(c.a<.004)discard;vec3 al=c.rgb/c.a;al*=al;float gold=smoothstep(.05,.16,al.g-al.b)*smoothstep(.25,.5,al.r),stem=smoothstep(J.y-4.,J.y+46.,dn);
 // a true lily red, with deep shade kept between the petals
 float lu=dot(c.rgb/c.a,vec3(.45,.40,.15)),pet=(1.-gold)*(1.-stem);al*=mix(vec3(1.),vec3(1.,.68,.98)*mix(.42,1.10,smoothstep(.10,.44,lu)),pet);
 // the shape of each petal comes from its own light and shade, the shape of the whole head from where it sits
 vec2 e=px*2.2,d=vec2(hgt(v-vec2(e.x,0))-hgt(v+vec2(e.x,0)),hgt(v-vec2(0,e.y))-hgt(v+vec2(0,e.y)));if(flip>.5)d.x=-d.x;
 vec3 N=normalize(vec3(d*4.0+clamp(f,-1.3,1.3)*.62*(1.-stem),1.));float fd=smoothstep(752.,690.,dn);
 if(mode>.5){o=mode<1.5?vec4(sqrt(al)*c.a,c.a)*fd:vec4((N*vec3(1.,1.,1.)*.5+.5)*c.a*fd,c.a*fd);return;}
 float cr=length(f),core=mix(.55,1.,smoothstep(.0,.62,cr));vec3 sum=al*amb*vec3(1.,.84,.86)*(1.-.30*N.y),h0=vec3(0);vec2 Cw=O+vec2(flip>.5?436.-C.x:C.x,C.y)*S;
 for(int i=0;i<3;i++){vec3 l,lc=vec3(1.,.88,.84);float at;
  if(i<2){vec4 K=i==0?L:L2;if(K.w<.01)continue;l=K.xyz-vec3(w,0);float D=length(l.xy);at=K.w*2.5/(1.+1.9*D*D/(reach*reach));l=normalize(l);vec2 td=normalize(K.xy-Cw);at*=mix(mix(.20,1.05,smoothstep(-1.15,.85,dot(f,td))),.8,stem);}
  else{float q=G.z>0.?smoothstep(G.z,G.z*.72,distance(w,G.xy)):0.;if(q<.01)continue;at=q*.95;l=normalize(vec3(-.45,-.75,.75));lc=vec3(1.,.82,.74);}
  float n=dot(N,l),dif=max(0.,(n+.30)/1.30);
  // light that comes through thin petals, warm and soft; only a faint sheen on top
  sum+=(al*(dif*dif*1.42+.07)+al*al.r*vec3(1.3,.34,.42)*(.07+.42*max(0.,.35-n))+vec3(.9,.42,.38)*al.r*pow(max(0.,dot(N,normalize(l+vec3(0,0,1)))),16.)*.10*(1.-stem))*at*lc;}
 sum+=al*gold*.22;sum*=core;sum=sum/(1.+max(max(sum.r,sum.g),sum.b)*.36)*1.16;o=vec4(sqrt(max(sum,0.))*c.a*fd,c.a*fd)*alpha;}`;
const plantProgram = (G) => G.prog('plant', V_PLANT, F_PLANT);
function plantLily(G, TX, x, top, S, flip, o, only) {
  BLOOMS.forEach((b, i) => {
    if (only != null && only != i) return;
    const T = TX[b.T];
    G.use('plant', {
      L: [0, 0, 1, 0],
      L2: [0, 0, 1, 0],
      G: [0, 0, 0],
      reach: 1,
      amb: 1,
      alpha: 1,
      mode: 0,
      bend: 0,
      wob: 0,
      t: 0,
      fy: 1,
      ...o,
      T: T.t,
      px: [1 / T.w, 1 / T.h],
      box: b.b,
      C: b.c,
      J: b.j,
      O: [x, top],
      S,
      flip: flip ? 1 : 0,
      ph: i * 2.1,
    });
    G.quad();
  });
}
