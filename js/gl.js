// ---------- drawing: mist and shadows behind the writing, flowers and butterfly in front ----------
const NOISE = `float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;
`;
const V_SPRITE =
  HEAD +
  `in vec2 a;uniform vec2 R,P,Z;uniform float bend,flip,rot,tilt;out vec2 v,w;
void main(){v=vec2(flip>.5?1.-a.x:a.x,a.y);float u=1.-a.y;vec2 p=P+a*Z,c=P+Z*.5;p.x+=bend*u*u*Z.y;vec2 d=p-c;d.y*=cos(tilt);float s=sin(rot),k=cos(rot);p=c+vec2(k*d.x-s*d.y,s*d.x+k*d.y);w=p;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);}`;
const F_LIT =
  HEAD +
  `in vec2 v,w;out vec4 o;uniform sampler2D T,N;uniform vec4 L,L2;uniform vec3 G;uniform float reach,amb,lod,useN,flip,alpha,fade,tip;
float dif;float lit(vec4 l,vec3 n){vec3 D=vec3(l.xy-w,l.z);float d=length(D.xy),at=l.w/(1.+1.7*d*d/(reach*reach))*smoothstep(3.4*reach,.4*reach,d);float q=dot(n,normalize(D))*.5+.5;dif=pow(q,9.)*at;return at*(.34+1.75*q*q*q);}
void main(){vec4 c=texture(T,v,lod);if(c.a<.004)discard;c*=mix(1.,smoothstep(.02,.30,1.-v.y),fade);
vec3 n=vec3(0,0,1);if(useN>.5){n=normalize(texture(N,v,lod*.5).xyz*2.-1.);if(flip>.5)n.x=-n.x;}
float e=lit(L,n),sp=dif;if(L2.w>.01){e+=lit(L2,n);sp+=dif;}
float wave=G.z>0.?smoothstep(G.z,G.z*.72,distance(w,G.xy)):0.;e=max(e,wave*(.30+.95*max(0.,dot(n,normalize(vec3(-.45,-.65,.62))))));
float gold=smoothstep(.10,.24,c.g-c.b)*smoothstep(.5,.8,c.r);
vec3 r=c.rgb*(amb+e)+c.rgb*c.r*sp*.55+c.rgb*gold*(tip+e*.5);o=vec4(r,c.a)*alpha;}`;
const F_OCC =
  HEAD + `in vec2 v,w;out vec4 o;uniform sampler2D T;uniform float alpha;void main(){o=vec4(texture(T,v).a*alpha);}`;
const V_FULL = HEAD + `in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0,1);}`;
const F_FOG =
  HEAD +
  NOISE +
  `in vec2 v;out vec4 o;uniform sampler2D O;uniform vec2 R,M;uniform vec4 L,L2;uniform float rad,flux,t,Y,S,blue,wave;
vec3 pal(float d){vec3 a=vec3(.455,.125,.165),b=vec3(.29,.063,.106),c=vec3(.137,.031,.055),z=vec3(.0667,.0196,.0275);return d<.258?mix(a,b,d/.258):d<.576?mix(b,c,(d-.258)/.318):mix(c,z,min(1.,(d-.576)/.424));}
float ray(vec2 p,vec2 l,float j){vec2 s=(l-p)/38.;float D=length(l-p),c=0.;p+=s*j;for(int i=0;i<37;i++){p+=s;if(distance(p,l)<58.*S)break;vec2 u=vec2(p.x/R.x,1.-p.y/R.y);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c+=textureLod(O,u,0.).r;}return exp(-c*min(1.,D/(R.x*.30))*.42);}
void main(){vec2 p=vec2(v.x,1.-v.y)*R;vec3 z=vec3(.0667,.0196,.0275);float j=hs(gl_FragCoord.xy+fract(t)*61.);
vec2 q=(p+vec2(0,Y*.55))/R.x;float f=fb(q*4.2+vec2(t*.022,-t*.012)+1.7*fb(q*2.6-vec2(t*.016,t*.02)));float mist=.26+1.02*f;
vec3 c=z;float sh=1.;
{float d=distance(p,L.xy);sh=ray(p,L.xy,j);float h=exp(-d*d/(2.*pow(150.*S*(1.+rad*.7),2.)));vec3 k=pal(d/(.66*R.x*rad))-z;k=mix(k,k*vec3(.62,.80,1.35)+vec3(0.,.004,.03),blue*smoothstep(.34*R.x,0.,d));c+=k*mist*mix(.30,1.,sh)*L.w+vec3(.40,.20,.18)*h*(.30+.42*f)*mix(.45,1.,sh)*L.w;}
if(L2.w>.01){float d=distance(p,L2.xy);float s2=ray(p,L2.xy,j);c+=(pal(d/(.5*R.x*rad))-z)*mist*mix(.3,1.,s2)*L2.w*.8;}
if(wave>0.)c+=vec3(.15,.035,.05)*smoothstep(1.05,.2,1.-p.y/R.y*.8)*(.5+f)*wave*.55;
float top=smoothstep(-.05,.20,p.y/R.y);c=z+(c-z)*mix(.30,1.,top);o=vec4(c+(j-.5)/160.,1);}`;
const F_COPY =
  HEAD +
  NOISE +
  `in vec2 v;out vec4 o;uniform sampler2D T;uniform float t;void main(){o=vec4(texture(T,v).rgb+(hs(gl_FragCoord.xy+fract(t)*37.)-.5)/110.,1);}`;
const V_FLY =
  HEAD +
  `in vec2 a;uniform vec2 R,C;uniform float Z,face,rot,th,wing,flex;out vec2 v;out float sh;
void main(){v=a;vec2 h=vec2(.77,.69),d=normalize(vec2(-.31,-.29)),n=vec2(-d.y,d.x),r=a-h;float al=dot(r,d),pe=dot(r,n),z=0.;sh=1.;
if(wing>.5){float q=th+flex*abs(pe)*abs(pe)*3.2+flex*.35*al;z=abs(pe)*sin(q);pe*=cos(q);sh=.80+.26*cos(q-.25);}
vec2 p=h+d*al+n*pe-vec2(.45,.5);p*=1./(1.-z*.75);p+=vec2(.05,-.20)*z;p.x*=face;float s=sin(rot*face),k=cos(rot*face);p=C+vec2(k*p.x-s*p.y,s*p.x+k*p.y)*Z;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);}`;
const F_FLY =
  HEAD +
  `in vec2 v;in float sh;out vec4 o;uniform sampler2D T;uniform float alpha,flux;void main(){vec4 c=texture(T,v,-.5);float l=dot(c.rgb,vec3(.33));vec3 k=pow(c.rgb/max(c.a,.004),vec3(1.35,1.38,1.36))*c.a*mix(.97,sh,.55)*mix(.6,1.,flux);o=vec4(k,c.a)*alpha;}`;
const V_PTS =
  HEAD +
  `in vec4 a;uniform vec2 R;uniform float dpr;out float q;void main(){q=a.w;gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0,1);gl_PointSize=a.z*10.*dpr;}`;
const F_PTS =
  HEAD +
  `in float q;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float e=smoothstep(.24,.06,d)+.42*pow(max(0.,1.-d),3.);o=vec4(vec3(1.,.83,.66)*e*q,0);}`;
const V_TEAM =
  HEAD +
  `in vec4 a;uniform vec2 R,P,Z;uniform vec4 L;uniform float p,dpr,S,t,on;out float q,g;
void main(){vec2 b=P+a.xy*Z;g=a.w;float f=clamp(p*1.75-.22-a.z*.75,0.,1.);float r=1.15;
if(g<.5){b.y+=f*f*R.y*.55;b.x+=sin(a.z*40.+f*5.)*26.*f;q=(1.-f)*(.30+.75*smoothstep(.20*R.x,.03*R.x,distance(b,L.xy))*L.w);}
else{float s=smoothstep(.35,1.,p);b+=(a.xy-.5)*Z*vec2(.06,.12)*s;q=(.62+.38*sin(t*1.6+a.z*30.))*mix(.75,1.,s);r=mix(2.2,3.7,s);}
q*=on;gl_Position=vec4(b.x/R.x*2.-1.,1.-b.y/R.y*2.,0,1);gl_PointSize=(g<.5?r*2.3:r*10.)*dpr;}`;
const F_TEAM =
  HEAD +
  `in float q,g;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float e=g<.5?smoothstep(1.,.45,d):smoothstep(.24,.06,d)+.42*pow(max(0.,1.-d),3.);o=vec4(mix(vec3(.86,.44,.43),vec3(1.,.83,.66),g)*e*q,0);}`;
const F_FX =
  HEAD +
  NOISE +
  `in vec2 v,w;out vec4 o;uniform float mode,t,k,earth;uniform vec2 D;
void main(){vec2 p=v*2.-1.;p.y=-p.y;float r=length(p);vec3 c=vec3(0);float A=0.;
if(mode<.5){float e=(exp(-r*r*16.)*.10+exp(-r*r*4.)*.11)*smoothstep(1.,.55,r)*k;c=mix(vec3(1.,.58,.52),vec3(1.,.80,.72),exp(-r*r*9.))*e+(hs(gl_FragCoord.xy)-.5)/140.*step(.004,e);A=e*.45;}
else if(mode<1.5){float y=(p.y+.50)/1.30;float n=ns(vec2(p.x*3.,p.y*2.1-t*2.6))*.6+ns(vec2(p.x*7.,p.y*4.6-t*4.4))*.4-.5;float x=p.x+n*.34*max(0.,y);float wd=.36*sqrt(max(0.,y+.05))*pow(max(0.,1.-y),.82)*1.25;float b=smoothstep(wd,wd*.12,abs(x))*step(-.05,y)*smoothstep(1.,.75,y+n*.3);float core=smoothstep(wd*.62,0.,abs(x))*smoothstep(.72,.05,y);
vec3 fl=vec3(1.,.27,.09)*b*.85+vec3(1.,.62,.20)*b*b*.75+vec3(1.,.88,.60)*core*.55;fl+=vec3(.25,.36,1.)*smoothstep(.20,.0,abs(y-.02))*smoothstep(.30,.05,abs(p.x))*.35;
float m=ns(p*3.+t*.25)*.10;float e=r-.40-m*.7;float s=exp(-pow(abs(e)/(e<0.?.20:.10),2.))*.50+exp(-r*r*5.)*.16;vec3 bl=mix(vec3(.13,.25,.85),vec3(.50,.66,1.),smoothstep(.25,.62,s))*s*(.75+m*3.2);
c=mix(bl,fl,earth)*k;}
else if(mode<2.5){vec2 u=p/max(r,.001);float n=fb(u*2.6+vec2(r*1.4-t*.16,t*.05))*.65+fb(u*6.+vec2(t*.07,r*2.-t*.22))*.55;c=(vec3(1.,.66,.50)*pow(n,2.4)*2.3*exp(-r*3.1)+vec3(1.,.86,.74)*exp(-r*r*26.)*.35)*smoothstep(1.,.5,r)*k;}
else{if(r>1.)discard;vec3 n=vec3(p,sqrt(1.-r*r));vec2 l=D;float ll=length(l);vec3 d=normalize(vec3(l,-.42*max(.4,1.-ll*.2)));float e=pow(max(0.,dot(n,d)),1.5);float b=fb(vec2(p.x*2.2+p.y*.8,p.y*5.));c=vec3(.075,.026,.036)*(.7+.7*b)+vec3(1.,.66,.48)*e*(.75+.5*b);c+=vec3(1.,.55,.42)*pow(1.-n.z,5.)*.35;A=smoothstep(1.,.965,r);c*=A;c*=k;A*=k;}
o=vec4(c,A);}`;
function makeGL(cv, opt) {
  const gl = cv.getContext('webgl2', { alpha: opt.alpha, premultipliedAlpha: true, antialias: !!opt.aa });
  if (!gl) throw Error('no webgl2');
  const G = { gl, P: {} },
    todo = [],
    sh = (k, s) => {
      const o = gl.createShader(k);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    };
  G.prog = (n, v, f) => {
    const p = gl.createProgram(),
      a = sh(gl.VERTEX_SHADER, v),
      b = sh(gl.FRAGMENT_SHADER, f);
    gl.attachShader(p, a);
    gl.attachShader(p, b);
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    todo.push([n, p, a, b]);
  };
  const par = gl.getExtension('KHR_parallel_shader_compile');
  // wait without freezing the page while the card prepares
  G.wait = async () => {
    if (par)
      while (todo.some((x) => !gl.getProgramParameter(x[1], par.COMPLETION_STATUS_KHR)) && !gl.isContextLost())
        await new Promise((r) => setTimeout(r, 16));
    G.ready();
  };
  G.ready = () => {
    for (const [n, p, a, b] of todo.splice(0)) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw Error(n + ' ' + gl.getProgramInfoLog(p) + gl.getShaderInfoLog(a) + gl.getShaderInfoLog(b));
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const x = gl.getActiveUniform(p, i);
        u[x.name] = [gl.getUniformLocation(p, x.name), x.type];
      }
      G.P[n] = { p, u };
    }
  };
  G.use = (n, o) => {
    const q = G.P[n];
    if (G.cur != n) {
      gl.useProgram(q.p);
      G.cur = n;
    }
    let unit = 0;
    for (const k in q.u) {
      const [l, ty] = q.u[k],
        x = o[k];
      if (ty == gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, x || G.blank);
        gl.uniform1i(l, unit++);
      } else if (ty == gl.FLOAT) gl.uniform1f(l, x || 0);
      else if (ty == gl.FLOAT_VEC2) gl.uniform2fv(l, x || [0, 0]);
      else if (ty == gl.FLOAT_VEC3) gl.uniform3fv(l, x || [0, 0, 0]);
      else gl.uniform4fv(l, x || [0, 0, 0, 0]);
    }
  };
  G.tex = (img, o = {}) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !o.raw);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  G.fbo = (w, h) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, x] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, x);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t, f, w, h };
  };
  // one 16 by 16 grid is enough for flat art, bending stems and flexing wings
  const n = 16,
    d = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [0, 1],
        [1, 0],
        [1, 1],
      ])
        d.push((x + i) / n, (y + j) / n);
  const buf = (data, size, use) => {
    const va = gl.createVertexArray(),
      b = gl.createBuffer();
    gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, use);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
    return { va, b };
  };
  G.buf = buf;
  G.grid = buf(new Float32Array(d), 2, gl.STATIC_DRAW);
  G.N = n * n * 6;
  G.quad = () => {
    gl.bindVertexArray(G.grid.va);
    gl.drawArrays(gl.TRIANGLES, 0, G.N);
  };
  G.blank = G.tex(new ImageData(new Uint8ClampedArray([0, 0, 0, 0]), 1, 1));
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return G;
}
