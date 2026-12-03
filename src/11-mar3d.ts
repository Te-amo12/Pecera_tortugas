/* ===== Mar 3D (WebGL): fondo con rocas, arena, algas y luz, sin librerías ===== */
function iniciarMar3D(): boolean {
  const cv = document.createElement("canvas"); cv.id = "mar3d"; cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  const gl = cv.getContext("webgl", { antialias: false, alpha: false }) as WebGLRenderingContext | null;
  if (!gl) return false;
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;uniform float t;uniform float n;uniform vec2 cam;
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sph(vec3 p,vec3 c,vec3 s){return (length((p-c)/s)-1.)*min(s.x,min(s.y,s.z));}
float cap(vec3 p,vec3 a,vec3 b,float rr){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-rr;}
float sand(vec3 p){return p.y+2.7-.13*sin(p.x*1.3+p.z*.5)-.07*sin(p.z*2.1-p.x*.7)-.03*sin(p.x*5.+p.z*3.);}
float rocks(vec3 p){
  float d=sph(p,vec3(-2.2,-1.6,5.),vec3(1.2,1.9,1.1));
  d=sm(d,sph(p,vec3(-1.5,-.4,4.6),vec3(.8,.9,.7)),.5);
  d=sm(d,sph(p,vec3(-2.4,.7,5.2),vec3(.7,.8,.6)),.45);
  float e=sph(p,vec3(2.3,-1.4,5.2),vec3(1.1,2.3,1.1));
  e=sm(e,sph(p,vec3(1.7,-.9,4.7),vec3(.7,.8,.7)),.5);
  e=sm(e,sph(p,vec3(2.5,1.1,5.4),vec3(.6,.9,.6)),.4);
  float d2=min(d,e);
  return d2+.07*sin(p.x*6.+p.y*2.)*sin(p.y*5.-p.z*3.)*sin(p.z*7.+p.x)+.03*sin(p.x*17.)*sin(p.y*15.)*sin(p.z*13.);}
float coral(vec3 p){
  float d=cap(p,vec3(.9,-2.7,4.3),vec3(.8,-1.7,4.3),.13);
  d=min(d,cap(p,vec3(.8,-2.1,4.3),vec3(1.2,-1.5,4.3),.09));
  d=min(d,cap(p,vec3(.85,-2.,4.3),vec3(.5,-1.4,4.3),.09));
  d=min(d,cap(p,vec3(-.6,-2.7,3.7),vec3(-.6,-1.9,3.7),.12));
  d=min(d,cap(p,vec3(-.6,-2.2,3.7),vec3(-.3,-1.7,3.7),.08));
  return d;}
float kelp(vec3 p){
  float d=9.;
  for(int k=0;k<3;k++){float fk=float(k);vec3 b=vec3(-.3+fk*.75,-2.7,4.9-fk*.3);
    vec3 a=b;
    for(int j=1;j<4;j++){float h=float(j)*.55;vec3 q=b+vec3(sin(t*.9+fk*2.+h*1.7)*.11*h,h,0.);d=min(d,cap(p,a,q,.075-.012*float(j)));a=q;}}
  return d;}
vec2 mp(vec3 p){
  float a=sand(p),b=min(rocks(p),sph(p,vec3(0.,-1.5,11.),vec3(4.,3.2,2.))),c=coral(p),k=kelp(p);
  vec2 o=vec2(a,0.);
  if(b<o.x)o=vec2(b,1.);
  if(c<o.x)o=vec2(c,2.);
  if(k<o.x)o=vec2(k,3.);
  o.x=sm(o.x,b,.0);return o;}
vec3 nor(vec3 p){vec2 e=vec2(.01,0.);return normalize(vec3(mp(p+e.xyy).x-mp(p-e.xyy).x,mp(p+e.yxy).x-mp(p-e.yxy).x,mp(p+e.yyx).x-mp(p-e.yyx).x));}
float cau(vec2 q){float v=sin(q.x+sin(q.y*1.3+t))*sin(q.y+sin(q.x*1.1-t*.9));return pow(1.-abs(v),7.);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;
  vec3 ro=vec3(cam.x*.35,cam.y*.2-.1,-.5);
  vec3 rd=normalize(vec3(uv.x*2.,uv.y*2.,1.5));
  float v=gl_FragCoord.y/r.y;
  vec3 top=vec3(.33,.72,.93),bot=vec3(.03,.2,.38);
  vec3 water=mix(bot,top,smoothstep(0.,1.,v*.9+.1));
  vec3 col=water;
  float d=0.;float id=-1.;
  for(int i=0;i<44;i++){vec2 h=mp(ro+rd*d);if(h.x<.004){id=h.y;break;}d+=h.x*.9;if(d>14.)break;}
  if(id>=0.){
    vec3 p=ro+rd*d;vec3 nn=nor(p);
    vec3 sun=normalize(vec3(.3,1.,-.2));
    float df=clamp(dot(nn,sun),0.,1.);
    float ao=clamp(.5+.5*nn.y,0.,1.);
    vec3 alb=vec3(.93,.82,.58);
    if(id>.5&&id<1.5){alb=mix(vec3(.5,.52,.5),vec3(.66,.64,.58),.5+.5*sin(p.y*9.+p.x*5.));
      alb=mix(alb,vec3(.28,.55,.34),smoothstep(.45,.9,nn.y)*.85);}
    if(id>1.5&&id<2.5)alb=mix(vec3(1.,.45,.55),vec3(1.,.62,.4),step(0.,p.x));
    if(id>2.5)alb=mix(vec3(.12,.45,.25),vec3(.35,.7,.35),fract(p.y*1.7));
    float c=cau(p.xz*2.2+p.y)*.9*(.5+.5*nn.y);
    vec3 lit=alb*(.25+.9*df*ao)+vec3(1.,.97,.85)*c*.45*df;
    lit+=alb*vec3(.15,.3,.4)*(.5-.5*nn.y)*.4;
    float fg=1.-exp(-d*.2);
    vec3 wf=mix(bot,top,.45);
    col=mix(lit,wf*.8,fg);
  }
  float a=uv.x*1.1+uv.y*.45;
  float bm=.5+.5*sin(a*7.+t*.4)*sin(a*3.1-t*.25);
  col+=vec3(.9,1.,.95)*pow(bm,3.)*smoothstep(-.2,.5,uv.y)*.11*(1.-.8*n);
  col*=1.-.35*dot(uv,uv)*.5;
  gl_FragColor=vec4(col,1.);}`;
  const sh = (ty: number, s: string) => { const o = gl.createShader(ty)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uN = gl.getUniformLocation(pr, "n"), uC = gl.getUniformLocation(pr, "cam");
  backEl.innerHTML = ""; floorEl.innerHTML = ""; backEl.appendChild(cv);
  let activo = true;
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); activo = false; cv.remove(); buildScenery(); });
  let esc = Math.min(devicePixelRatio || 1, 2) * 0.5;
  const ajustar = () => { cv.width = Math.max(2, Math.floor(tank.clientWidth * 1.08 * esc)); cv.height = Math.max(2, Math.floor(tank.clientHeight * 1.08 * esc)); gl.viewport(0, 0, cv.width, cv.height); };
  ajustar(); addEventListener("resize", ajustar);
  let nn = 0, fr = 0, lx = 9, ly = 9, t0 = performance.now(), cuenta = 0;
  const f = (ms: number) => {
    if (!activo) return;
    requestAnimationFrame(f); fr++;
    const mov = Math.abs(estado.cam.x - lx) + Math.abs(estado.cam.y - ly) > .002;
    if (!mov && fr % 2) return;                       /* quieto: solo 30 fps */
    lx = estado.cam.x; ly = estado.cam.y;
    nn += ((estado.noche ? 1 : 0) - nn) * 0.06;
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, ms / 1000); gl.uniform1f(uN, nn);
    gl.uniform2f(uC, lx, ly); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (++cuenta === 90) {                            /* resolución dinámica: si va lento, baja la calidad */
      const fps = 90000 / (ms - t0); t0 = ms; cuenta = 0;
      if (fps < 38 && esc > .26) { esc *= .8; ajustar(); }
    }
  };
  requestAnimationFrame(f);
  return true;
}
