/* ===== Escenario: fondo, suelo, primer plano y cáusticas (WebGL) ===== */
const lp = (p: number): number => (p + 4) / 1.08; /* % del tanque -> % de una capa con inset -4% */

function algae(x: number, y: number, h: number, c1: string, c2: string): string {
  let d = `M${x} ${y}`; const n = 5, seg = h / n;
  for (let i = 0; i < n; i++) d += ` q${(i % 2 ? 1 : -1) * 14} ${-seg / 2} 0 ${-seg}`;
  let leaves = "";
  for (let i = 1; i < n; i++) leaves += `<ellipse cx="${x + (i % 2 ? 9 : -9)}" cy="${y - i * seg + 4}" rx="9" ry="3.4" fill="${c2}" transform="rotate(${i % 2 ? -30 : 30} ${x} ${y - i * seg})"/>`;
  return `<g class="sway" style="animation-delay:${R(-4, 0)}s"><path d="${d}" stroke="${c1}" stroke-width="6" fill="none" stroke-linecap="round"/>${leaves}</g>`;
}
function seagrass(x: number, y: number, n: number, c: string): string {
  let s = "";
  for (let i = 0; i < n; i++) { const h = rnd(34, 70), dx = rnd(-10, 10); s += `<path class="sway" style="animation-delay:${R(-4, 0)}s" d="M${x + i * 5} ${y} q${dx} ${-h / 2} ${dx * 0.5} ${-h}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>`; }
  return s;
}
function coralTree(x: number, y: number, len: number, ang: number, depth: number, col: string): string {
  if (depth === 0) return `<circle cx="${x}" cy="${y}" r="2.6" fill="${col}"/>`;
  const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
  return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${depth * 1.7}" stroke-linecap="round"/>` +
    coralTree(x2, y2, len * 0.74, ang - 0.5 - Math.random() * 0.2, depth - 1, col) + coralTree(x2, y2, len * 0.74, ang + 0.5 + Math.random() * 0.2, depth - 1, col);
}
function seaFan(x: number, y: number, s: number, col: string): string {
  let l = "";
  for (let i = -7; i <= 7; i++) l += `<line x1="0" y1="0" x2="${i * 5}" y2="-${34 - Math.abs(i) * 1.2}" stroke="${col}" stroke-width="1.4" stroke-linecap="round"/>`;
  let ar = ""; for (let k = 1; k <= 3; k++) ar += `<path d="M${-7 * 5 * k / 3 * .9} ${-(34 - 7 * 1.2) * k / 3} Q0 ${-(34) * k / 3 - 6} ${7 * 5 * k / 3 * .9} ${-(34 - 7 * 1.2) * k / 3}" stroke="${col}" stroke-width="1" fill="none" opacity=".7"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway">${l}${ar}<line x1="0" y1="0" x2="0" y2="10" stroke="${col}" stroke-width="4"/></g></g>`;
}
function tubes(x: number, y: number, col: string): string {
  let s = ""; for (let i = 0; i < 4; i++) { const h = rnd(18, 40); s += `<path d="M${x + i * 9} ${y} v${-h} q4 -4 8 0 v${h}z" fill="${col}" stroke="#0003"/><ellipse cx="${x + i * 9 + 4}" cy="${y - h}" rx="4" ry="1.8" fill="#0004"/>`; }
  return s;
}
function urchin(x: number, y: number, r: number, col: string): string {
  let s = ""; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; s += `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(a) * r * 1.8).toFixed(1)}" y2="${(y + Math.sin(a) * r * 1.8).toFixed(1)}" stroke="${col}" stroke-width="1.4" stroke-linecap="round"/>`; }
  return s + `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
}
function brain(x: number, y: number, r: number, col: string): string {
  return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><path d="M${x - r * .7} ${y - r * .2}q${r * .3} -${r * .5} ${r * .5} 0t${r * .5} 0 ${r * .4} 0M${x - r * .6} ${y + r * .3}q${r * .3} -${r * .4} ${r * .5} 0t${r * .5} 0" stroke="#0003" stroke-width="1.6" fill="none"/><ellipse cx="${x - r * .3}" cy="${y - r * .4}" rx="${r * .3}" ry="${r * .15}" fill="#fff5"/></g>`;
}
function anemone(x: number, y: number, col: string): string {
  let s = ""; for (let i = -6; i <= 6; i++) s += `<line x1="${x + i * 2}" y1="${y}" x2="${x + i * 3.2}" y2="${y - 22 + Math.abs(i)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/><circle cx="${x + i * 3.2}" cy="${y - 22 + Math.abs(i)}" r="2.2" fill="#fff9"/>`;
  return `<g class="sway">${s}</g>`;
}
function starSvg(x: number, y: number, r: number, col: string): string {
  let p = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p += `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)} `; }
  let dots = ""; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; dots += `<circle cx="${(x + Math.cos(a) * r * .5).toFixed(1)}" cy="${(y + Math.sin(a) * r * .5).toFixed(1)}" r="1.3" fill="#fff8"/>`; }
  return `<polygon points="${p}" fill="${col}" stroke="#0003" stroke-width="1" stroke-linejoin="round"/>${dots}`;
}
function shellSvg(x: number, y: number, s: number, col: string): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 6 Q-14 -12 0 -14 Q14 -12 12 6Z" fill="${col}" stroke="#0003"/><path d="M0 -13V6M-6 -11L-8 6M6 -11L8 6" stroke="#fff8" stroke-width="1"/></g>`;
}
function rockTex(clipId: string, x0: number, x1: number): string {
  let s = `<g clip-path="url(#${clipId})">`;
  for (let i = 0; i < 90; i++) { const x = rnd(x0, x1), y = rnd(180, 640); s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${R(3, 14)}" ry="${R(2, 6)}" fill="${Math.random() > .5 ? "#fff" : "#12303d"}" opacity="${R(.05, .17)}"/>`; }
  for (let i = 0; i < 16; i++) { const x = rnd(x0, x1), y = rnd(240, 620); s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${R(10, 26)}" ry="${R(4, 9)}" fill="#5fae7b" opacity="${R(.15, .35)}"/>`; }
  return s + "</g>";
}
function particlesFar(): string {
  let s = ""; for (let i = 0; i < 28; i++) s += `<path d="M${R(60, 300)} ${R(260, 360)}q7 -5 14 0q-7 3 -14 0z"/>`; return s;
}

function buildScenery(): void {
  backEl.innerHTML = `<svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id="rk" x1="0" x2="1"><stop offset="0" stop-color="#a7a79a"/><stop offset=".55" stop-color="#7e8d8e"/><stop offset="1" stop-color="#5a6f78"/></linearGradient>
    <linearGradient id="rk2" x1="1" x2="0"><stop offset="0" stop-color="#b3a998"/><stop offset=".6" stop-color="#85928f"/><stop offset="1" stop-color="#60737a"/></linearGradient>
    <clipPath id="cl"><path d="M0 240C22 236 46 268 60 300C76 332 94 342 100 382C108 432 90 472 110 522C120 552 140 582 150 640L0 640Z"/></clipPath>
    <clipPath id="cr"><path d="M360 190C336 198 320 236 305 278C290 318 300 350 285 400C270 450 280 500 260 560C254 590 250 620 245 640L360 640Z"/></clipPath></defs>
    <g opacity=".22" fill="#0a4a7a" style="filter:blur(2px)"><path d="M40 130q40 -30 100 -4q-30 16 -100 4z"/><path d="M250 100q50 -26 90 8q-40 10 -90 -8z"/><path d="M130 190q30 -20 70 0q-30 10 -70 0z"/><path d="M230 170l36 -7 -12 8 14 6z"/></g>
    <g opacity=".3" fill="#0e5a8f">${particlesFar()}</g>
    <g opacity=".35" fill="#2c6f9a" style="filter:blur(1.5px)"><path d="M120 470q20 -50 40 -10q14 -40 34 0q18 -30 28 14v40h-102z"/><path d="M180 520q12 -40 30 -6q10 -30 26 4v30h-56z"/></g>
    <path d="M0 240C22 236 46 268 60 300C76 332 94 342 100 382C108 432 90 472 110 522C120 552 140 582 150 640L0 640Z" fill="url(#rk)"/>${rockTex("cl", 0, 150)}
    <path d="M360 190C336 198 320 236 305 278C290 318 300 350 285 400C270 450 280 500 260 560C254 590 250 620 245 640L360 640Z" fill="url(#rk2)"/>${rockTex("cr", 245, 360)}
    <path d="M100 382C108 432 90 472 110 522" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/>
    ${seagrass(150, 600, 7, "#6fbf8a")}${seagrass(214, 610, 6, "#5aa89a")}
    ${algae(150, 600, 150, "#5fae7b", "#7fcf95")}${algae(165, 610, 110, "#7bc48a", "#9ae0a4")}${algae(238, 620, 170, "#4f9f9a", "#6fc3b8")}${algae(226, 626, 120, "#5fae7b", "#7fcf95")}
    <g transform="translate(205 520) scale(.9)" opacity=".9">${coralTree(0, 0, 30, 0, 5, "#c077c9")}</g>
    ${seaFan(130, 470, 1.2, "#e07aa8")}${seaFan(300, 340, 1, "#f09a6b")}${seaFan(76, 330, .9, "#b78af0")}
    ${tubes(262, 440, "#e9b44c")}${tubes(70, 560, "#6bc6d9")}
    <g transform="translate(20 330)">${anemone(0, 0, "#ff9dbd")}</g><g transform="translate(325 400)">${anemone(0, 0, "#c9a0ff")}</g>
    ${brain(98, 410, 16, "#e8a2b8")}${brain(285, 372, 14, "#a9c97a")}${brain(118, 540, 12, "#9ad0e0")}
    <g transform="translate(64 470) scale(.9)">${coralTree(0, 0, 26, 0, 4, "#ff8a6b")}</g><g transform="translate(300 450) scale(.8)">${coralTree(0, 0, 26, 0, 4, "#f4b860")}</g>
    <g transform="translate(34 400) scale(.7)">${coralTree(0, 0, 26, 0, 4, "#7fd6c9")}</g>
    ${urchin(84, 520, 6, "#4a3a7a")}${urchin(268, 560, 5, "#7a3a5a")}</svg>`;

  floorEl.innerHTML = `<svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e3b0"/><stop offset="1" stop-color="#d9b97a"/></linearGradient></defs>
    <path d="M0 596Q70 578 150 592T300 586T360 590V640H0Z" fill="url(#sd)"/><path d="M0 596Q70 578 150 592T300 586T360 590" stroke="#fff9" stroke-width="2" fill="none"/>
    ${Array.from({ length: 18 }, () => `<path d="M${R(0, 330)} ${R(606, 636)}q12 -4 26 0" stroke="#b78e4f" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>`).join("")}
    ${Array.from({ length: 40 }, () => `<circle cx="${R(0, 360)}" cy="${R(600, 638)}" r="${R(.8, 2.4)}" fill="${pick(["#fff", "#c79a58", "#e9c88d"])}" opacity=".6"/>`).join("")}
    ${Array.from({ length: 7 }, () => `<ellipse cx="${R(10, 350)}" cy="${R(604, 634)}" rx="${R(4, 9)}" ry="${R(2, 4)}" fill="${pick(["#9a9a90", "#b8a98a", "#8a8f93"])}" stroke="#0002"/>`).join("")}
    ${shellSvg(86, 624, 1.2, "#f6b8c4")}${shellSvg(210, 618, 1, "#ffd6a0")}${shellSvg(340, 604, .9, "#c9b6ff")}</svg>`;

  frontEl.innerHTML = `<svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice">
    <g transform="translate(28 604)">${coralTree(0, 0, 34, -0.1, 5, "#ff7b8a")}</g><g transform="translate(336 610)">${coralTree(0, 0, 30, 0.1, 5, "#7fd6c9")}</g><g transform="translate(298 604)">${coralTree(0, 0, 22, 0, 4, "#ffcf6b")}</g>
    ${algae(10, 640, 190, "#3f9a72", "#5ec08f")}${algae(26, 640, 130, "#58b585", "#7fd9a6")}${algae(348, 640, 200, "#3f9a8a", "#5ec0b0")}${algae(332, 640, 140, "#58b585", "#7fd9a6")}
    <g transform="translate(180 604)"><path d="M0 0v-26" stroke="#ff8fb5" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-28" r="6" fill="#ff8fb5"/><circle cx="0" cy="-28" r="2.4" fill="#ffe27a"/></g></svg>`;
}

/* ---------- Cáusticas con WebGL (luz que baila en el fondo) ---------- */
function iniciarCausticas(): void {
  const cv = $("caustics") as HTMLCanvasElement;
  const gl = (cv.getContext("webgl", { premultipliedAlpha: true, alpha: true }) || cv.getContext("experimental-webgl")) as WebGLRenderingContext | null;
  if (!gl) { cv.style.display = "none"; return; }
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform float n;
  void main(){vec2 uv=gl_FragCoord.xy/r;float v=1.-uv.y;vec2 p=uv*vec2(r.x/r.y,1.)*7.;vec2 i=p;float c=1.;float inten=.006;
    for(int k=0;k<4;k++){float tt=t*(1.-(3.5/float(k+1)));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten)));}
    c/=4.;c=1.17-pow(c,1.4);float k=pow(abs(c),8.);k=clamp(k,0.,1.);
    float m=.18+.8*smoothstep(.45,1.,v)+.35*smoothstep(.25,0.,v);m*=1.-.55*n;
    vec3 col=mix(vec3(1.,.97,.85),vec3(.6,.8,1.),n);gl_FragColor=vec4(col*k*m,k*m);}`;
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.style.display = "none"; return; }
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uN = gl.getUniformLocation(pr, "n");
  let nn = 0;
  const ajustar = () => { cv.width = Math.max(2, Math.floor(W * 0.5)); cv.height = Math.max(2, Math.floor(H * 0.5)); gl.viewport(0, 0, cv.width, cv.height); };
  ajustar(); addEventListener("resize", ajustar);
  let fr = 0;
  const f = (ms: number) => {
    if (++fr % 2) { requestAnimationFrame(f); return; }   /* 30 fps bastan para la luz */
    nn += ((estado.noche ? 1 : 0) - nn) * 0.06;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, ms / 1000 * 0.5 + 23); gl.uniform1f(uN, nn);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
