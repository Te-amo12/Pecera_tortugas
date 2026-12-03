"use strict";
const $ = (id) => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const R = (a, b) => rnd(a, b).toFixed(1);
const tank = $("tank"), backEl = $("back"), midEl = $("mid"), floorEl = $("floor"), frontEl = $("front");
let W = 360, H = 640, T = 0;
const NS = "http://www.w3.org/2000/svg";
const store = {
    get(k) { try {
        return localStorage.getItem(k);
    }
    catch (e) {
        return null;
    } },
    set(k, v) { try {
        localStorage.setItem(k, v);
    }
    catch (e) { } }
};
const buzz = (n = 12) => { try {
    navigator.vibrate && navigator.vibrate(n);
}
catch (e) { } };
const inicio = new Date(DATOS.inicio + "T00:00:00-05:00").getTime();
const dias = Math.max(1, Math.floor((Date.now() - inicio) / 864e5) + 1);
const sub = (s) => s.replace(/\{dias\}/g, String(dias)).replace(/\{nombre\}/g, DATOS.nombre);
/* estado compartido entre módulos */
const estado = {
    noche: false,
    corriente: { x: 0, y: 0 },
    cam: { x: 0, y: 0 },
    mute: false
};
/* ===== Audio (Web Audio): ambiente submarino + sonidos suaves ===== */
const AUD = (() => {
    let ac = null, master, amb, started = false, muted = false;
    let pista = 0, nivel = .5, cajaT = 0, nota = 0, pEl = null;
    const pistas = () => ["Mar suave", "Caja de música ♡", ...(DATOS.musicas || []).map((m) => m.n)];
    const melodia = [523, 587, 659, 784, 659, 587, 523, 392, 440, 523, 587, 659, 587, 523, 440, 392];
    function ctx() {
        try {
            ac = ac || new (window.AudioContext || window.webkitAudioContext)();
            if (ac.state === "suspended")
                ac.resume();
        }
        catch (e) { }
        return ac;
    }
    function tone(f, d = 0.9, v = 0.06, type = "sine", glide = 0, delay = 0) {
        if (muted || !started)
            return;
        const a = ctx();
        if (!a)
            return;
        const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f, t);
        if (glide)
            o.frequency.exponentialRampToValueAtTime(glide, t + d);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + d + 0.05);
    }
    const api = {
        start() {
            if (started)
                return;
            const a = ctx();
            if (!a)
                return;
            started = true;
            master = a.createGain();
            master.gain.value = muted ? 0 : 1;
            master.connect(a.destination);
            const len = a.sampleRate * 4, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
            let last = 0;
            for (let i = 0; i < len; i++) {
                const w = Math.random() * 2 - 1;
                last = (last + 0.02 * w) / 1.02;
                d[i] = last * 3.5;
            }
            const src = a.createBufferSource();
            src.buffer = buf;
            src.loop = true;
            const lp = a.createBiquadFilter();
            lp.type = "lowpass";
            lp.frequency.value = 520;
            amb = a.createGain();
            amb.gain.value = 0.5;
            const lfo = a.createOscillator(), lg = a.createGain();
            lfo.frequency.value = 0.12;
            lg.gain.value = 180;
            lfo.connect(lg).connect(lp.frequency);
            lfo.start();
            src.connect(lp).connect(amb).connect(master);
            src.start();
            [130.81, 164.81, 196, 261.63].forEach((f, i) => {
                const o = a.createOscillator(), g = a.createGain();
                o.type = "sine";
                o.frequency.value = f;
                g.gain.value = 0.024;
                const l = a.createOscillator(), lgn = a.createGain();
                l.frequency.value = 0.07 + i * 0.03;
                lgn.gain.value = 0.008;
                l.connect(lgn).connect(g.gain);
                l.start();
                o.connect(g).connect(amb);
                o.start();
            });
            setInterval(() => { if (!muted && Math.random() < 0.5)
                api.bloop(0.02); }, 2800);
        },
        tone,
        bloop(v = 0.04) { tone(rnd(500, 800), 0.25, v, "sine", rnd(900, 1300)); },
        toc() { tone(180, 0.18, 0.12, "sine", 70); tone(90, 0.25, 0.1, "triangle", 50); },
        chime(i = 0) { tone([523, 587, 659, 784, 880, 988][i % 6], 1.1, 0.06); },
        arpeggio() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 1.4, 0.06, "sine", 0, i * 0.18)); },
        setMute(m) { muted = m; estado.mute = m; if (master)
            master.gain.value = m ? 0 : 1; if (pEl)
            pEl.muted = m; },
        isMute() { return muted; },
        setNight(n) { nivel = n ? 0.85 : 0.5; if (amb && pista === 0)
            amb.gain.value = nivel; },
        /* cambia entre: mar generado, caja de música y las pistas de datos.musicas (archivos en audio/) */
        siguientePista() {
            api.start();
            const lista = pistas();
            pista = (pista + 1) % lista.length;
            if (pEl) {
                pEl.pause();
                pEl = null;
            }
            clearInterval(cajaT);
            if (amb)
                amb.gain.value = pista === 0 ? nivel : 0;
            if (pista === 1)
                cajaT = window.setInterval(() => { tone(melodia[nota++ % 16], 1.8, .05, "triangle"); if (nota % 8 === 1)
                    tone(131, 3.2, .035); }, 720);
            if (pista >= 2) {
                pEl = new Audio(DATOS.musicas[pista - 2].src);
                pEl.loop = true;
                pEl.volume = .55;
                pEl.muted = muted;
                pEl.play().catch(() => { });
            }
            return lista[pista];
        },
        wake() { ctx(); }
    };
    return api;
})();
/* ===== Escenario: fondo, suelo, primer plano y cáusticas (WebGL) ===== */
const lp = (p) => (p + 4) / 1.08; /* % del tanque -> % de una capa con inset -4% */
function algae(x, y, h, c1, c2) {
    let d = `M${x} ${y}`;
    const n = 5, seg = h / n;
    for (let i = 0; i < n; i++)
        d += ` q${(i % 2 ? 1 : -1) * 14} ${-seg / 2} 0 ${-seg}`;
    let leaves = "";
    for (let i = 1; i < n; i++)
        leaves += `<ellipse cx="${x + (i % 2 ? 9 : -9)}" cy="${y - i * seg + 4}" rx="9" ry="3.4" fill="${c2}" transform="rotate(${i % 2 ? -30 : 30} ${x} ${y - i * seg})"/>`;
    return `<g class="sway" style="animation-delay:${R(-4, 0)}s"><path d="${d}" stroke="${c1}" stroke-width="6" fill="none" stroke-linecap="round"/>${leaves}</g>`;
}
function seagrass(x, y, n, c) {
    let s = "";
    for (let i = 0; i < n; i++) {
        const h = rnd(34, 70), dx = rnd(-10, 10);
        s += `<path class="sway" style="animation-delay:${R(-4, 0)}s" d="M${x + i * 5} ${y} q${dx} ${-h / 2} ${dx * 0.5} ${-h}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>`;
    }
    return s;
}
function coralTree(x, y, len, ang, depth, col) {
    if (depth === 0)
        return `<circle cx="${x}" cy="${y}" r="2.6" fill="${col}"/>`;
    const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
    return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${depth * 1.7}" stroke-linecap="round"/>` +
        coralTree(x2, y2, len * 0.74, ang - 0.5 - Math.random() * 0.2, depth - 1, col) + coralTree(x2, y2, len * 0.74, ang + 0.5 + Math.random() * 0.2, depth - 1, col);
}
function seaFan(x, y, s, col) {
    let l = "";
    for (let i = -7; i <= 7; i++)
        l += `<line x1="0" y1="0" x2="${i * 5}" y2="-${34 - Math.abs(i) * 1.2}" stroke="${col}" stroke-width="1.4" stroke-linecap="round"/>`;
    let ar = "";
    for (let k = 1; k <= 3; k++)
        ar += `<path d="M${-7 * 5 * k / 3 * .9} ${-(34 - 7 * 1.2) * k / 3} Q0 ${-(34) * k / 3 - 6} ${7 * 5 * k / 3 * .9} ${-(34 - 7 * 1.2) * k / 3}" stroke="${col}" stroke-width="1" fill="none" opacity=".7"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway">${l}${ar}<line x1="0" y1="0" x2="0" y2="10" stroke="${col}" stroke-width="4"/></g></g>`;
}
function tubes(x, y, col) {
    let s = "";
    for (let i = 0; i < 4; i++) {
        const h = rnd(18, 40);
        s += `<path d="M${x + i * 9} ${y} v${-h} q4 -4 8 0 v${h}z" fill="${col}" stroke="#0003"/><ellipse cx="${x + i * 9 + 4}" cy="${y - h}" rx="4" ry="1.8" fill="#0004"/>`;
    }
    return s;
}
function urchin(x, y, r, col) {
    let s = "";
    for (let i = 0; i < 18; i++) {
        const a = i * Math.PI / 9;
        s += `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(a) * r * 1.8).toFixed(1)}" y2="${(y + Math.sin(a) * r * 1.8).toFixed(1)}" stroke="${col}" stroke-width="1.4" stroke-linecap="round"/>`;
    }
    return s + `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
}
function brain(x, y, r, col) {
    return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><path d="M${x - r * .7} ${y - r * .2}q${r * .3} -${r * .5} ${r * .5} 0t${r * .5} 0 ${r * .4} 0M${x - r * .6} ${y + r * .3}q${r * .3} -${r * .4} ${r * .5} 0t${r * .5} 0" stroke="#0003" stroke-width="1.6" fill="none"/><ellipse cx="${x - r * .3}" cy="${y - r * .4}" rx="${r * .3}" ry="${r * .15}" fill="#fff5"/></g>`;
}
function anemone(x, y, col) {
    let s = "";
    for (let i = -6; i <= 6; i++)
        s += `<line x1="${x + i * 2}" y1="${y}" x2="${x + i * 3.2}" y2="${y - 22 + Math.abs(i)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/><circle cx="${x + i * 3.2}" cy="${y - 22 + Math.abs(i)}" r="2.2" fill="#fff9"/>`;
    return `<g class="sway">${s}</g>`;
}
function starSvg(x, y, r, col) {
    let p = "";
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r;
        p += `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)} `;
    }
    let dots = "";
    for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
        dots += `<circle cx="${(x + Math.cos(a) * r * .5).toFixed(1)}" cy="${(y + Math.sin(a) * r * .5).toFixed(1)}" r="1.3" fill="#fff8"/>`;
    }
    return `<polygon points="${p}" fill="${col}" stroke="#0003" stroke-width="1" stroke-linejoin="round"/>${dots}`;
}
function shellSvg(x, y, s, col) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 6 Q-14 -12 0 -14 Q14 -12 12 6Z" fill="${col}" stroke="#0003"/><path d="M0 -13V6M-6 -11L-8 6M6 -11L8 6" stroke="#fff8" stroke-width="1"/></g>`;
}
function rockTex(clipId, x0, x1) {
    let s = `<g clip-path="url(#${clipId})">`;
    for (let i = 0; i < 90; i++) {
        const x = rnd(x0, x1), y = rnd(180, 640);
        s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${R(3, 14)}" ry="${R(2, 6)}" fill="${Math.random() > .5 ? "#fff" : "#12303d"}" opacity="${R(.05, .17)}"/>`;
    }
    for (let i = 0; i < 16; i++) {
        const x = rnd(x0, x1), y = rnd(240, 620);
        s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${R(10, 26)}" ry="${R(4, 9)}" fill="#5fae7b" opacity="${R(.15, .35)}"/>`;
    }
    return s + "</g>";
}
function particlesFar() {
    let s = "";
    for (let i = 0; i < 28; i++)
        s += `<path d="M${R(60, 300)} ${R(260, 360)}q7 -5 14 0q-7 3 -14 0z"/>`;
    return s;
}
function buildScenery() {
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
function iniciarCausticas() {
    const cv = $("caustics");
    const gl = (cv.getContext("webgl", { premultipliedAlpha: true, alpha: true }) || cv.getContext("experimental-webgl"));
    if (!gl) {
        cv.style.display = "none";
        return;
    }
    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform float n;
  void main(){vec2 uv=gl_FragCoord.xy/r;float v=1.-uv.y;vec2 p=uv*vec2(r.x/r.y,1.)*7.;vec2 i=p;float c=1.;float inten=.006;
    for(int k=0;k<4;k++){float tt=t*(1.-(3.5/float(k+1)));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten)));}
    c/=4.;c=1.17-pow(c,1.4);float k=pow(abs(c),8.);k=clamp(k,0.,1.);
    float m=.18+.8*smoothstep(.45,1.,v)+.35*smoothstep(.25,0.,v);m*=1.-.55*n;
    vec3 col=mix(vec3(1.,.97,.85),vec3(.6,.8,1.),n);gl_FragColor=vec4(col*k*m,k*m);}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        cv.style.display = "none";
        return;
    }
    gl.useProgram(pr);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uN = gl.getUniformLocation(pr, "n");
    let nn = 0;
    const ajustar = () => { cv.width = Math.max(2, Math.floor(W * 0.5)); cv.height = Math.max(2, Math.floor(H * 0.5)); gl.viewport(0, 0, cv.width, cv.height); };
    ajustar();
    addEventListener("resize", ajustar);
    let fr = 0;
    const f = (ms) => {
        if (++fr % 2) {
            requestAnimationFrame(f);
            return;
        } /* 30 fps bastan para la luz */
        nn += ((estado.noche ? 1 : 0) - nn) * 0.06;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uR, cv.width, cv.height);
        gl.uniform1f(uT, ms / 1000 * 0.5 + 23);
        gl.uniform1f(uN, nn);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
}
/* ===== Mar 3D (WebGL): fondo con rocas, arena, algas y luz, sin librerías ===== */
function iniciarMar3D() {
    const cv = document.createElement("canvas");
    cv.id = "mar3d";
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    const gl = cv.getContext("webgl", { antialias: false, alpha: false });
    if (!gl)
        return false;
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
    const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS))
        return false;
    gl.useProgram(pr);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uN = gl.getUniformLocation(pr, "n"), uC = gl.getUniformLocation(pr, "cam");
    backEl.innerHTML = "";
    floorEl.innerHTML = "";
    backEl.appendChild(cv);
    let activo = true;
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); activo = false; cv.remove(); buildScenery(); });
    let esc = Math.min(devicePixelRatio || 1, 2) * 0.5;
    const ajustar = () => { cv.width = Math.max(2, Math.floor(tank.clientWidth * 1.08 * esc)); cv.height = Math.max(2, Math.floor(tank.clientHeight * 1.08 * esc)); gl.viewport(0, 0, cv.width, cv.height); };
    ajustar();
    addEventListener("resize", ajustar);
    let nn = 0, fr = 0, lx = 9, ly = 9, t0 = performance.now(), cuenta = 0;
    const f = (ms) => {
        if (!activo)
            return;
        requestAnimationFrame(f);
        fr++;
        const mov = Math.abs(estado.cam.x - lx) + Math.abs(estado.cam.y - ly) > .002;
        if (!mov && fr % 2)
            return; /* quieto: solo 30 fps */
        lx = estado.cam.x;
        ly = estado.cam.y;
        nn += ((estado.noche ? 1 : 0) - nn) * 0.06;
        gl.uniform2f(uR, cv.width, cv.height);
        gl.uniform1f(uT, ms / 1000);
        gl.uniform1f(uN, nn);
        gl.uniform2f(uC, lx, ly);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (++cuenta === 90) { /* resolución dinámica: si va lento, baja la calidad */
            const fps = 90000 / (ms - t0);
            t0 = ms;
            cuenta = 0;
            if (fps < 38 && esc > .26) {
                esc *= .8;
                ajustar();
            }
        }
    };
    requestAnimationFrame(f);
    return true;
}
function turtleSVG(c) {
    return `<svg viewBox="0 0 200 120"><g class="tail"><path d="M30 78q-18 2 -22 12q16 -2 28 -4z" fill="${c.skin}" stroke="${c.line}" stroke-width="2.5" stroke-linejoin="round"/></g>
  <g class="flip" style="animation-delay:-.8s"><path d="M62 84q-8 22 -26 24q-6 -10 4 -20q10 -8 22 -4z" fill="${c.skin2}" stroke="${c.line}" stroke-width="2.5" stroke-linejoin="round"/></g>
  <path d="M34 78Q100 100 170 78Q160 98 100 100Q50 100 34 78Z" fill="${c.belly}" stroke="${c.line}" stroke-width="2.5" stroke-linejoin="round"/>
  <g class="shell"><path d="M36 78C34 30 156 24 166 78Z" fill="${c.shell}" stroke="${c.line}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M42 70C60 58 142 58 160 70" stroke="${c.shell2}" stroke-width="5" fill="none" opacity=".55"/>
  <path d="M100 36v28M72 44l12 20M128 44l-12 20M54 62l18 4M146 62l-18 4M84 64h32" stroke="${c.line}" stroke-width="2.2" fill="none" opacity=".7" stroke-linecap="round"/>
  <ellipse cx="78" cy="42" rx="14" ry="6" fill="#fff" opacity=".28" transform="rotate(-18 78 42)"/></g>
  <g class="flip"><path d="M104 88q-4 26 14 30q14 -2 10 -16q-4 -10 -14 -14z" fill="${c.skin2}" stroke="${c.line}" stroke-width="2.5" stroke-linejoin="round"/></g>
  <g><path d="M150 70q8 -16 28 -14q22 4 20 24q-2 18 -24 16q-18 -2 -24 -26z" fill="${c.skin}" stroke="${c.line}" stroke-width="2.8" stroke-linejoin="round"/>
  <circle cx="178" cy="66" r="5.4" fill="#12324a"/><circle cx="180" cy="64" r="1.9" fill="#fff"/><ellipse cx="173" cy="78" rx="6" ry="3.6" fill="#ff9fb0" opacity=".75"/>
  <path d="M184 80q4 3 8 0" stroke="${c.line}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="160" cy="66" r="1.6" fill="${c.spot}"/><circle cx="166" cy="60" r="1.4" fill="${c.spot}"/></g></svg>`;
}
function fishSVG(c) {
    return `<svg viewBox="0 0 100 64"><g class="tail"><path d="M24 32L-2 12Q8 32 -2 52Z" fill="${c.fin}" stroke="${c.line}" stroke-width="2.2" stroke-linejoin="round"/></g>
  <path d="M38 14q14 -14 30 -2z" fill="${c.fin}" stroke="${c.line}" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="52" cy="33" rx="34" ry="21" fill="${c.body}" stroke="${c.line}" stroke-width="2.6"/>
  <clipPath id="fc${c.id}"><ellipse cx="52" cy="33" rx="34" ry="21"/></clipPath>
  <g clip-path="url(#fc${c.id})"><path d="M44 8h8v50h-8zM62 8h6v50h-6z" fill="${c.stripe}" opacity=".85"/><ellipse cx="50" cy="46" rx="26" ry="10" fill="#fff" opacity=".25"/></g>
  <g class="tail" style="--td:.8s"><path d="M52 40q6 10 14 8q-2 -8 -10 -10z" fill="${c.fin}" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/></g>
  <circle cx="72" cy="28" r="4.4" fill="#12324a"/><circle cx="73.6" cy="26.6" r="1.6" fill="#fff"/><ellipse cx="70" cy="38" rx="4.6" ry="2.8" fill="#ff9fb0" opacity=".7"/>
  <path d="M82 36q3 2.4 5 0" stroke="${c.line}" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
}
function pufferSVG() {
    let sp = "";
    for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        sp += `<circle cx="${(46 + Math.cos(a) * 26).toFixed(1)}" cy="${(40 + Math.sin(a) * 26).toFixed(1)}" r="2.2" fill="#b88340"/>`;
    }
    return `<svg viewBox="0 0 110 80"><g class="tail"><path d="M18 40L2 28Q8 40 2 52Z" fill="#e7b370" stroke="#7a4f22" stroke-width="2.2" stroke-linejoin="round"/></g>
  <circle cx="46" cy="40" r="28" fill="#f2c27f" stroke="#7a4f22" stroke-width="2.8"/>${sp}<ellipse cx="44" cy="54" rx="20" ry="10" fill="#fff0cc" opacity=".8"/>
  <g class="tail" style="--td:.6s"><path d="M44 42q8 12 18 6q-4 -10 -14 -10z" fill="#e7b370" stroke="#7a4f22" stroke-width="2" stroke-linejoin="round"/></g>
  <circle cx="64" cy="32" r="5.2" fill="#fff" stroke="#7a4f22" stroke-width="1.6"/><circle cx="65.4" cy="32.4" r="3" fill="#12324a"/><ellipse cx="62" cy="46" rx="5" ry="3" fill="#ff9fb0" opacity=".7"/><ellipse cx="73" cy="44" rx="4" ry="3" fill="#a8672f"/></svg>`;
}
function jellySVG(c) {
    let t = "";
    for (let i = 0; i < 5; i++)
        t += `<path class="tent" style="animation-delay:${-i * .35}s" d="M${18 + i * 11} 56q-6 14 0 26t0 24" stroke="${c.t}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 90 120">${t}<g class="dome"><path d="M8 56C8 8 82 8 82 56Q45 66 8 56Z" fill="${c.body}" stroke="${c.line}" stroke-width="2.6" stroke-linejoin="round" opacity=".95"/>
  <ellipse cx="34" cy="24" rx="12" ry="5" fill="#fff" opacity=".5" transform="rotate(-24 34 24)"/><circle cx="34" cy="46" r="3" fill="#2a2140"/><circle cx="56" cy="46" r="3" fill="#2a2140"/>
  <ellipse cx="26" cy="52" rx="5" ry="3" fill="#ff8fb0" opacity=".7"/><ellipse cx="64" cy="52" rx="5" ry="3" fill="#ff8fb0" opacity=".7"/></g></svg>`;
}
function horseSVG(c) {
    const d = "M34 30 C36 54 22 58 26 78 C29 96 14 100 14 88 C14 80 24 80 24 88";
    return `<svg viewBox="0 0 60 112"><path d="${d}" stroke="${c.line}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c.body}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M29 42h9M27 54h9M26 66h8" stroke="${c.line}" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>
  <g class="horse-t"><path d="M25 40q-13 6 -9 19q9 -4 11 -13z" fill="${c.fin}" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/></g>
  <path d="M30 16l-5 -7l7 2l0 -8l6 7z" fill="${c.fin}" stroke="${c.line}" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="38" cy="25" r="12" fill="${c.body}" stroke="${c.line}" stroke-width="2.4"/><path d="M46 22L58 27Q60 32 55 33L46 31z" fill="${c.body}" stroke="${c.line}" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="41" cy="22" r="3" fill="#12324a"/><circle cx="42" cy="21" r="1" fill="#fff"/><ellipse cx="42" cy="31" rx="3.4" ry="2" fill="#ff9fb0" opacity=".75"/></svg>`;
}
function mantaSVG() {
    return `<svg viewBox="-24 0 244 110"><path d="M12 56C-6 60 -14 70 -22 86" stroke="#1d3f6a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <g class="wing"><path d="M10 56C40 6 130 4 168 40C186 38 206 44 214 52C196 62 176 62 168 68C132 104 44 104 10 56Z" fill="#7aa6d8" stroke="#1d3f6a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M40 56C70 28 120 26 150 46" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/><circle cx="90" cy="48" r="3" fill="#fff" opacity=".5"/><circle cx="110" cy="40" r="2.4" fill="#fff" opacity=".5"/></g>
  <circle cx="176" cy="46" r="3.6" fill="#12324a"/><circle cx="177.4" cy="44.8" r="1.2" fill="#fff"/><path d="M192 56q4 2.4 8 0" stroke="#1d3f6a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}
const turtleCols = [
    { shell: "#6fcf7f", shell2: "#4aa65e", skin: "#c9f0a0", skin2: "#a8e08a", belly: "#f6f0b8", line: "#1f5f4a", spot: "#8fc46a" },
    { shell: "#ff9fb8", shell2: "#e2708f", skin: "#ffe0e6", skin2: "#ffc2cf", belly: "#fff3e0", line: "#8a3050", spot: "#f6a0b4" },
    { shell: "#7fc4ff", shell2: "#4f98e0", skin: "#d8efff", skin2: "#b4dcff", belly: "#f4fbff", line: "#25507e", spot: "#8fc0ee" },
    { shell: "#ffd36b", shell2: "#e6a93a", skin: "#fff0b8", skin2: "#ffe08a", belly: "#fff9e0", line: "#7a5416", spot: "#f0c868" },
    { shell: "#c9a7ff", shell2: "#9a76e0", skin: "#eadcff", skin2: "#d6c0ff", belly: "#faf4ff", line: "#52358c", spot: "#c0a0ee" },
    { shell: "#ff9a7a", shell2: "#e0704f", skin: "#ffe0cf", skin2: "#ffc4aa", belly: "#fff1e6", line: "#8a3a22", spot: "#f0a88a" }
];
const fishCols = [
    { body: "#ffd45e", fin: "#ffb03a", stripe: "#3a6fd0", line: "#6a4a10" }, { body: "#ff9a6b", fin: "#ff6f4a", stripe: "#fff", line: "#7a2a14" },
    { body: "#8fd3ff", fin: "#5aa8f0", stripe: "#2a4f98", line: "#1c3f6a" }, { body: "#c9a7ff", fin: "#a07ae8", stripe: "#fff", line: "#4a2e8a" }
];
const jellyCols = [{ body: "#ffc2da", t: "#ff9ec0", line: "#c05080" }, { body: "#bfe4ff", t: "#8cc8f5", line: "#3a78b0" }, { body: "#e4d0ff", t: "#c4a0f5", line: "#6a48b0" }, { body: "#c9ffe4", t: "#8fe8bd", line: "#2a8a68" }];
const horseCol = { body: "#ffd45e", fin: "#ffb03a", line: "#8a5a10" };
const horseRosa = { body: "#ff9fc0", fin: "#ff6f9a", line: "#9a2f58" };
const crs = [];
let foods = [];
const scares = [];
function addCr(kind, svg, wFrac, ratio, o) {
    const el = document.createElement("div");
    el.className = "cr " + kind;
    el.innerHTML = svg;
    midEl.appendChild(el);
    const d = o.d ?? 1;
    const c = Object.assign({ kind, el, x: rnd(0, W), y: rnd(H * .2, H * .7), vx: 0, vy: 0, wFrac, ratio, d, ph: rnd(0, 7), school: -1, idx: 0, held: false, sc: 1, tsc: 1, flee: 0, maxSp: 40, tilt: 0, face: 1, dir: Math.random() < .5 ? 1 : -1, by: 0 }, o);
    c.by = c.y;
    c.vx = c.dir * c.maxSp * .6;
    const bl = (1 - d) * 2.4;
    el.style.filter = (bl > .6 ? `blur(${bl.toFixed(2)}px) ` : "") + `brightness(${(0.8 + 0.2 * d).toFixed(2)})`;
    crs.push(c);
    return c;
}
const sizeOf = (c) => W * c.wFrac * c.d;
function fitAll() { for (const c of crs)
    c.el.style.width = sizeOf(c) + "px"; }
/* imagen propia opcional: si existe img/<nombre>.png reemplaza el dibujo (mirando a la derecha) */
function crearCriaturas() {
    DATOS.tortugas.slice(0, 6).forEach((_, i) => {
        const c = addCr("turtle", turtleSVG(turtleCols[i]), .25, .6, { maxSp: rnd(18, 28), idx: i, d: 1, y: H * (.2 + i * .09), by: H * (.2 + i * .09) });
        c.el.setAttribute("role", "button");
        c.el.setAttribute("aria-label", DATOS.tortugas[i].nombre);
        if (foundSet.has(i))
            c.el.classList.add("seen");
        sprite(c, ["tortuga2", "tortuga1", "tortuga3", "tortuga4", "tortuga2", "tortuga3"][i], i > 3 ? 40 + i * 25 : 0);
    });
    /* dos cardúmenes + peces sueltos */
    for (let s = 0; s < 2; s++) {
        const cx = rnd(W * .2, W * .8), cy = rnd(H * .25, H * .55);
        for (let i = 0; i < 8; i++) {
            const col = fishCols[s * 2], c = addCr("fish", fishSVG(Object.assign({ id: s * 10 + i }, col)), .07, .64, { school: s, maxSp: 70 + s * 10, d: rnd(.75, .95), x: cx + rnd(-40, 40), y: cy + rnd(-40, 40) });
            c.vx = rnd(-30, 30);
            c.vy = rnd(-10, 10);
            sprite(c, s ? "pezazul" : "payaso");
        }
    }
    for (let i = 0; i < 4; i++)
        sprite(addCr("fish", fishSVG(Object.assign({ id: 100 + i }, fishCols[i])), rnd(.09, .13), .64, { maxSp: rnd(50, 80), d: rnd(.9, 1.1) }), i % 2 ? "pezazul" : "payaso", i > 1 ? 45 : 0);
    sprite(addCr("puffer", pufferSVG(), .14, .73, { maxSp: 26, y: H * .55, d: 1 }), "globo");
    jellyCols.forEach((jc, i) => sprite(addCr("jelly", jellySVG(jc), .13, 1, { maxSp: 0, d: rnd(.8, 1), x: W * (.15 + i * .24), y: H * rnd(.25, .8), ph: rnd(0, 7) }), "medusa", [0, 70, 150, 250][i % 4]));
    const h = addCr("horse", horseSVG(horseCol), .09, 2.6, { maxSp: 14, d: .95, x: W * .42, y: H * .8, anchor: 0 });
    h.el.setAttribute("role", "button");
    h.el.setAttribute("aria-label", "Caballito de mar");
    sprite(h, "caballito");
    sprite(addCr("manta", mantaSVG(), .3, 1, { maxSp: 14, d: .55, x: -W * .3, y: H * .17, dir: 1, wait: 6 }), "manta");
    fitAll();
}
const horseAnchors = [[.43, .8], [.62, .76], [.2, .72], [.55, .5]];
/* ===== asustar peces (toque en el vidrio, sacudida) ===== */
function asustar(x, y, radio) {
    for (const c of crs) {
        if (c.kind !== "fish" && c.kind !== "puffer" && c.kind !== "horse")
            continue;
        const dx = c.x - x, dy = c.y - y, d = Math.hypot(dx, dy);
        if (d < radio) {
            c.flee = 1.4;
            const k = (radio - d) / radio * 260 / (d + 1);
            c.vx += dx * k;
            c.vy += dy * k;
            if (c.kind === "puffer")
                c.tsc = 1.4;
        }
    }
}
function asustarTodo() { asustar(W / 2, H / 2, W * 2); }
/* ===== comida ===== */
function soltarComida() {
    AUD.wake();
    AUD.bloop();
    buzz(10);
    for (let i = 0; i < 8; i++)
        setTimeout(() => {
            const el = document.createElement("i");
            el.className = "food";
            tank.appendChild(el);
            foods.push({ el, x: rnd(W * .2, W * .8), y: H * .05, v: rnd(34, 52), ph: rnd(0, 7) });
        }, i * 130);
}
function comer(f) { f.el.remove(); foods = foods.filter(x => x !== f); PS.burst(f.x, f.y, 2, false); AUD.tone(rnd(700, 1000), .15, .04); }
function nearestFood(c) {
    let best = null, bd = 1e9;
    for (const f of foods) {
        const d = Math.hypot(f.x - c.x, f.y - c.y);
        if (d < bd) {
            bd = d;
            best = f;
        }
    }
    return best;
}
/* ===== actualización por cuadro ===== */
function actualizarCriaturas(dt) {
    const fishes = crs.filter(c => c.kind === "fish");
    const cur = estado.corriente;
    for (const c of crs) {
        const w = sizeOf(c), h = w * c.ratio;
        if (c.held) {
            c.x += (W / 2 - c.x) * dt * 5;
            c.y += (H * .3 - c.y) * dt * 5;
            c.sc += (c.tsc - c.sc) * dt * 6;
            c.vx = c.vy = 0;
            renderCr(c, w, h);
            continue;
        }
        c.sc += (c.tsc - c.sc) * dt * 4;
        if (c.flee > 0) {
            c.flee -= dt;
            if (c.flee <= 0)
                c.tsc = 1;
        }
        const food = (c.kind === "fish" || c.kind === "turtle" || c.kind === "puffer") && c.flee <= 0 ? nearestFood(c) : null;
        switch (c.kind) {
            case "fish": {
                let sx = 0, sy = 0, ax = 0, ay = 0, cx = 0, cy = 0, n = 0;
                if (c.school >= 0)
                    for (const o of fishes) {
                        if (o === c || o.school !== c.school)
                            continue;
                        const dx = o.x - c.x, dy = o.y - c.y, d2 = dx * dx + dy * dy;
                        if (d2 > 120 * 120)
                            continue;
                        n++;
                        ax += o.vx;
                        ay += o.vy;
                        cx += o.x;
                        cy += o.y;
                        if (d2 < 26 * 26) {
                            sx -= dx;
                            sy -= dy;
                        }
                    }
                if (n) {
                    ax /= n;
                    ay /= n;
                    cx = cx / n - c.x;
                    cy = cy / n - c.y;
                    c.vx += ((ax - c.vx) * .9 + cx * .7 + sx * 2.2) * dt;
                    c.vy += ((ay - c.vy) * .9 + cy * .7 + sy * 2.2) * dt;
                }
                c.vx += Math.cos(T * .7 + c.ph * 3) * 14 * dt;
                c.vy += Math.sin(T * .9 + c.ph * 2) * 10 * dt;
                if (food) {
                    c.vx += (food.x - c.x) * dt * 2.4;
                    c.vy += (food.y - c.y) * dt * 2.4;
                    if (Math.hypot(food.x - c.x, food.y - c.y) < w * .35)
                        comer(food);
                }
                steerBounds(c, dt, 40, H * .1, H * .8);
                limitSpeed(c, c.flee > 0 ? 2.8 : 1, 0.45);
                break;
            }
            case "puffer": {
                c.vx += Math.cos(T * .5 + c.ph) * 8 * dt;
                c.vy += Math.sin(T * .6 + c.ph) * 6 * dt;
                if (food) {
                    c.vx += (food.x - c.x) * dt * 1.8;
                    c.vy += (food.y - c.y) * dt * 1.8;
                    if (Math.hypot(food.x - c.x, food.y - c.y) < w * .4)
                        comer(food);
                }
                steerBounds(c, dt, 60, H * .15, H * .78);
                limitSpeed(c, c.flee > 0 ? 3 : 1, .35);
                break;
            }
            case "turtle": {
                if (c.call && c.call.t > 0) {
                    c.call.t -= dt;
                    c.vx += (clamp((c.call.x - c.x) * .8, -70, 70) - c.vx) * dt * 1.6;
                    c.vy += (clamp((c.call.y - c.y) * .8, -50, 50) - c.vy) * dt * 1.6;
                }
                else if (food) {
                    c.vx += (clamp((food.x - c.x) * .9, -60, 60) - c.vx) * dt * 1.4;
                    c.vy += (clamp((food.y - c.y) * .9, -40, 40) - c.vy) * dt * 1.4;
                    if (Math.hypot(food.x - c.x, food.y - c.y) < w * .3)
                        comer(food);
                }
                else {
                    c.vx += (c.dir * c.maxSp - c.vx) * dt * .8;
                    c.vy += ((c.by - c.y) * .25 + Math.sin(T * .35 + c.ph) * 6 - c.vy) * dt;
                    if (c.x > W + w * .4 && c.dir > 0) {
                        c.dir = -1;
                        c.by = rnd(H * .18, H * .7);
                    }
                    else if (c.x < -w * .4 && c.dir < 0) {
                        c.dir = 1;
                        c.by = rnd(H * .18, H * .7);
                    }
                }
                const sp = Math.min(1, Math.hypot(c.vx, c.vy) / 60);
                c.el.style.setProperty("--fd", (2 - sp * 1.1).toFixed(2) + "s");
                break;
            }
            case "jelly": {
                const p = T * 1.25 + c.ph, thrust = Math.pow(Math.max(0, Math.sin(p)), 2);
                c.vy += (-thrust * 70 + 14) * dt;
                c.vy *= 1 - dt * .9;
                c.vx += (cur.x * 30 + Math.sin(T * .3 + c.ph) * 10 - c.vx) * dt * .6;
                if (c.y < -h) {
                    c.y = H * 1.02;
                    c.x = rnd(W * .1, W * .9);
                    c.vy = 0;
                }
                if (c.y > H * 1.1)
                    c.y = H * 1.1;
                if (c.x < -w)
                    c.x = W + w * .5;
                if (c.x > W + w)
                    c.x = -w * .5;
                break;
            }
            case "horse": {
                const a = horseAnchors[c.anchor], tx = a[0] * W, ty = a[1] * H;
                c.wait = (c.wait ?? 3) - dt;
                if (c.wait <= 0) {
                    c.anchor = (c.anchor + 1 + Math.floor(Math.random() * 2)) % horseAnchors.length;
                    c.wait = rnd(6, 12);
                }
                c.vx += ((tx - c.x) * .35 - c.vx) * dt;
                c.vy += ((ty - c.y) * .35 + Math.sin(T * 1.2 + c.ph) * 6 - c.vy) * dt;
                c.face = c.vx >= 0 ? 1 : -1;
                break;
            }
            case "manta": {
                if (c.wait > 0) {
                    c.wait -= dt;
                    c.vx = 0;
                    c.vy = 0;
                    break;
                }
                c.vx = c.dir * c.maxSp;
                c.vy = Math.sin(T * .3) * 6;
                c.x += 0;
                if ((c.dir > 0 && c.x > W + w) || (c.dir < 0 && c.x < -w)) {
                    c.dir = -c.dir;
                    c.wait = rnd(8, 20);
                    c.by = rnd(H * .1, H * .35);
                    c.y = c.by;
                }
                break;
            }
        }
        /* integración */
        c.x += (c.vx + (c.kind === "fish" ? cur.x * 20 : 0)) * dt;
        c.y += (c.vy + (c.kind === "fish" ? cur.y * 20 : 0)) * dt;
        if (c.kind === "turtle" || c.kind === "fish" || c.kind === "puffer" || c.kind === "manta") {
            if (Math.abs(c.vx) > 6)
                c.face = c.vx > 0 ? 1 : -1;
        }
        else if (c.kind === "jelly")
            c.face = 1;
        const target = c.kind === "horse" ? clamp(c.vy / 80, -.3, .3) * -1 : clamp(c.vy / Math.max(30, Math.abs(c.vx)), -.55, .55);
        c.tilt += (target - c.tilt) * dt * 4;
        renderCr(c, w, h);
    }
    /* comida cayendo */
    foods.forEach(f => { f.y += f.v * dt; f.x += Math.sin(T * 2 + f.ph) * 8 * dt; f.el.style.transform = `translate(${f.x}px,${f.y}px)`; });
    foods = foods.filter(f => { if (f.y > H * .93) {
        f.el.remove();
        return false;
    } return true; });
}
function steerBounds(c, dt, m, yMin, yMax) {
    if (c.x < m)
        c.vx += 160 * dt;
    if (c.x > W - m)
        c.vx -= 160 * dt;
    if (c.y < yMin)
        c.vy += 120 * dt;
    if (c.y > yMax)
        c.vy -= 120 * dt;
}
function limitSpeed(c, mult, minF) {
    const sp = Math.hypot(c.vx, c.vy) || 1, max = c.maxSp * mult, min = c.maxSp * minF;
    const k = sp > max ? max / sp : sp < min ? min / sp : 1;
    c.vx *= k;
    c.vy *= k;
}
function renderCr(c, w, h) {
    animSpr(c);
    const rot = c.kind === "jelly" ? Math.sin(T * 1.25 + c.ph) * .08 : c.tilt;
    c.el.style.transform = `translate(${(c.x - w / 2).toFixed(1)}px,${(c.y - h / 2).toFixed(1)}px) scaleX(${c.face}) rotate(${rot.toFixed(3)}rad) scale(${c.sc.toFixed(3)})`;
}
/* ===== Animales 3D (imágenes WebP con transparencia) y su animación ===== */
let spritesPend = 0;
function sprite(c, nombre, hue = 0) {
    spritesPend++;
    const im = new Image();
    im.alt = "";
    im.draggable = false;
    im.decoding = "async";
    im.onerror = () => { spritesPend--; };
    im.onload = () => { spritesPend--; c.ratio = im.naturalHeight / im.naturalWidth; c.el.innerHTML = ""; c.el.appendChild(im); c.spr = im; if (hue)
        im.style.setProperty("--hue", hue + "deg"); fitAll(); };
    im.src = "img/" + nombre + ".webp";
    return c;
}
/* animación del cuerpo 3D: aleteo, ondulación y pulso según el animal */
function animSpr(c) {
    const im = c.spr;
    if (!im)
        return;
    const sp = Math.hypot(c.vx, c.vy), a = Math.sin(T * (c.kind === "fish" ? 7 + sp * .06 : c.kind === "jelly" ? 2.4 : 2.1) + c.ph);
    let tf = "";
    if (c.kind === "turtle")
        tf = `skewX(${(a * 5).toFixed(2)}deg) scaleY(${(1 + a * .05).toFixed(3)}) rotate(${(Math.sin(T * 1.05 + c.ph) * 2.5).toFixed(2)}deg)`;
    else if (c.kind === "fish")
        tf = `skewX(${(a * 7).toFixed(2)}deg) scaleX(${(1 + a * .035).toFixed(3)})`;
    else if (c.kind === "jelly") {
        im.style.transformOrigin = "50% 15%";
        tf = `scale(${(1 - a * .07).toFixed(3)},${(1 + a * .13).toFixed(3)})`;
    }
    else if (c.kind === "manta")
        tf = `scaleY(${(1 + a * .11).toFixed(3)}) skewY(${(a * 3).toFixed(2)}deg)`;
    else if (c.kind === "puffer")
        tf = `scale(${(1 + a * .04).toFixed(3)}) rotate(${(a * 2).toFixed(2)}deg)`;
    else
        tf = `rotate(${(a * 4).toFixed(2)}deg)`;
    im.style.transform = tf;
}
/* ===== Objetos del fondo con los que se puede jugar: almeja, cofre, estrellas, cangrejo, pulpo ===== */
const ptr = { x: W / 2, y: H / 2 };
const props = {};
let crabX = .5, crabDir = 1, crabWait = 2, crabSpeed = 0, clamT = 5, octT = 8;
function nuevoProp(id, clase, svg, xp, yp, wp, label) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "prop " + clase;
    b.innerHTML = svg;
    b.setAttribute("aria-label", label);
    b.style.left = lp(xp) + "%";
    b.style.top = lp(yp) + "%";
    b.style.width = wp + "%";
    floorEl.appendChild(b);
    props[id] = { el: b, x: xp, y: yp, w: wp };
    return b;
}
const clamSVG = `<svg viewBox="0 0 60 46"><path d="M4 34Q30 54 56 34Q52 22 30 22Q8 22 4 34Z" fill="#f1a9bc" stroke="#9a4a62" stroke-width="2" stroke-linejoin="round"/><path d="M14 34l4 8M24 36l2 10M36 36l-2 10M46 34l-4 8" stroke="#c97a92" stroke-width="1.6" stroke-linecap="round"/>
  <circle class="pearl" cx="30" cy="28" r="6" fill="#fff" stroke="#d8c8e8" stroke-width="1.4"/><circle class="pearl" cx="28" cy="26" r="1.8" fill="#fff"/>
  <g class="clam-top"><path d="M4 34Q8 6 30 6Q52 6 56 34Q30 24 4 34Z" fill="#f8c4d0" stroke="#9a4a62" stroke-width="2" stroke-linejoin="round"/><path d="M30 8v22M20 10l4 20M40 10l-4 20M12 16l8 14M48 16l-8 14" stroke="#e08fa8" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></svg>`;
const chestSVG = `<svg viewBox="0 0 70 56"><rect x="6" y="24" width="58" height="28" rx="3" fill="#a86a3a" stroke="#5a3418" stroke-width="2"/><path d="M6 36h58M22 24v28M48 24v28" stroke="#5a3418" stroke-width="2" opacity=".6"/>
  <g class="coins"><ellipse cx="22" cy="24" rx="8" ry="3" fill="#f4d06f" stroke="#a8782a"/><ellipse cx="38" cy="22" rx="9" ry="3.4" fill="#ffe27a" stroke="#a8782a"/><ellipse cx="52" cy="24" rx="7" ry="3" fill="#f4d06f" stroke="#a8782a"/><circle cx="36" cy="18" r="2" fill="#fff"/></g>
  <g class="lid"><path d="M6 24Q6 4 35 4Q64 4 64 24Z" fill="#c08046" stroke="#5a3418" stroke-width="2"/><path d="M22 6v18M48 6v18" stroke="#5a3418" stroke-width="2" opacity=".6"/><rect x="31" y="20" width="8" height="9" rx="1.5" fill="#f4d06f" stroke="#7a5416"/></g></svg>`;
const starfishSVG = (col) => `<svg viewBox="-20 -20 40 40">${starSvg(0, 0, 17, col)}</svg>`;
const crabSVG = `<svg viewBox="0 0 46 34"><g class="legs"><path d="M12 22l-8 7M17 25l-5 7M34 22l8 7M29 25l5 7" stroke="#e5604f" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>
  <path d="M10 17l-7 -9l6 -2M36 17l7 -9l-6 -2" stroke="#ee6b5b" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="4" cy="7" r="4" fill="#ee6b5b" stroke="#a33" stroke-width="1"/><circle cx="42" cy="7" r="4" fill="#ee6b5b" stroke="#a33" stroke-width="1"/>
  <ellipse cx="23" cy="20" rx="15" ry="10" fill="#ee6b5b" stroke="#a33" stroke-width="1.4"/><path d="M15 26q8 4 16 0" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>
  <path d="M17 11v-4M29 11v-4" stroke="#a33" stroke-width="2"/><circle cx="17" cy="6" r="3.2" fill="#fff"/><circle cx="29" cy="6" r="3.2" fill="#fff"/><circle cx="17.6" cy="6.4" r="1.6" fill="#222"/><circle cx="29.6" cy="6.4" r="1.6" fill="#222"/></svg>`;
function octoSVG() {
    let t = "";
    for (let i = 0; i < 6; i++) {
        const x = 28 + i * 11;
        t += `<path class="tent" style="animation-delay:${-i * .4}s;stroke:var(--oc)" d="M${x} 56q${i % 2 ? 12 : -12} 16 ${i % 2 ? -4 : 4} 30q-4 8 ${i % 2 ? 8 : -8} 10" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    }
    return `<svg viewBox="0 0 110 100" style="--oc:#c77dff">${t}<ellipse cx="55" cy="38" rx="31" ry="29" style="fill:var(--oc)" stroke="#5a2a8a" stroke-width="2.6"/><ellipse cx="42" cy="22" rx="11" ry="5" fill="#fff" opacity=".35" transform="rotate(-24 42 22)"/>
  <circle cx="68" cy="26" r="3" fill="#fff" opacity=".35"/><circle cx="74" cy="34" r="2" fill="#fff" opacity=".3"/>
  <circle cx="44" cy="42" r="9" fill="#fff" stroke="#5a2a8a" stroke-width="1.6"/><circle cx="68" cy="42" r="9" fill="#fff" stroke="#5a2a8a" stroke-width="1.6"/>
  <circle class="pup" id="pupL" cx="44" cy="43" r="4.6" fill="#1a1230"/><circle class="pup" id="pupR" cx="68" cy="43" r="4.6" fill="#1a1230"/>
  <ellipse cx="36" cy="54" rx="6" ry="3.4" fill="#ff8fb0" opacity=".75"/><ellipse cx="76" cy="54" rx="6" ry="3.4" fill="#ff8fb0" opacity=".75"/><path d="M50 56q5 4 10 0" stroke="#5a2a8a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}
function crearProps() {
    nuevoProp("almeja", "clam", clamSVG, 30, 96, 13, "Almeja con perla").onclick = () => tocarAlmeja();
    nuevoProp("cofre", "chest", chestSVG, 70, 95.5, 15, "Cofre del tesoro").onclick = () => tocarCofre();
    nuevoProp("estrella1", "star", starfishSVG("#ff9fb7"), 12, 97.5, 10, "Estrella de mar").onclick = (e) => tocarEstrella(e.currentTarget);
    nuevoProp("estrella2", "star", starfishSVG("#ffb86a"), 88, 98, 8, "Estrella de mar").onclick = (e) => tocarEstrella(e.currentTarget);
    nuevoProp("cangrejo", "crab", crabSVG, 50, 98, 11, "Cangrejo").onclick = () => tocarCangrejo();
    nuevoProp("pulpo", "oct", octoSVG(), 90, 63, 22, "Pulpo").onclick = () => tocarPulpo();
}
function tocarAlmeja() {
    const c = props.almeja.el;
    AUD.wake();
    if (!c.classList.contains("open")) {
        c.classList.add("open");
        AUD.chime(2);
        clamT = 7;
        return;
    }
    const p = props.almeja;
    PS.burst(W * .3, H * .93, 10, true);
    AUD.arpeggio();
    buzz(20);
    abrirCarta("🦪", "La perla", pick(DATOS.almeja));
    clamT = 4;
}
let cofreN = 0;
function tocarCofre() {
    const c = props.cofre.el;
    AUD.wake();
    c.classList.add("open");
    AUD.chime(4);
    buzz(20);
    PS.burst(W * .7, H * .9, 12, true);
    const t = DATOS.cofre[cofreN++ % DATOS.cofre.length];
    setTimeout(() => abrirCarta("🧰", "Del cofre del tesoro", t, () => c.classList.remove("open")), 500);
}
let estN = 0;
function tocarEstrella(el) {
    AUD.wake();
    el.classList.remove("wig");
    void el.offsetWidth;
    el.classList.add("wig");
    AUD.chime(estN++);
    buzz(10);
    avisar(pick(DATOS.estrella));
    const r = el.getBoundingClientRect(), t = tank.getBoundingClientRect();
    corazon(r.left - t.left + r.width / 2, r.top - t.top);
}
function tocarCangrejo() { crabWait = 0; crabSpeed = .5; crabDir = Math.random() < .5 ? -1 : 1; AUD.tone(900, .08, .05, "square"); AUD.tone(700, .08, .04, "square", 0, .1); }
function tocarPulpo() {
    const o = props.pulpo.el;
    AUD.wake();
    const svg = o.querySelector("svg");
    svg.style.setProperty("--oc", pick(["#ff8fb5", "#7fc4ff", "#ffd36b", "#8fe8b0", "#c77dff", "#ff9a7a"]));
    const r = o.getBoundingClientRect(), t = tank.getBoundingClientRect(), ink = document.createElement("i");
    ink.className = "ink";
    ink.style.cssText = `left:${r.left - t.left - 20}px;top:${r.top - t.top + r.height * .2}px;width:${r.width * 1.2}px;height:${r.width * 1.2}px`;
    tank.appendChild(ink);
    setTimeout(() => ink.remove(), 2300);
    AUD.tone(300, .4, .07, "sine", 120);
    buzz(25);
    abrirCarta("🐙", "El pulpo", pick(DATOS.pulpo));
}
function actualizarProps(dt) {
    /* almeja: se abre y cierra sola */
    clamT -= dt;
    if (clamT <= 0) {
        props.almeja.el.classList.toggle("open");
        clamT = props.almeja.el.classList.contains("open") ? 6 : rnd(8, 14);
    }
    /* cangrejo: camina por la arena */
    crabWait -= dt;
    if (crabWait <= 0) {
        crabX += crabDir * (crabSpeed || .035) * dt;
        if (crabX > .78) {
            crabDir = -1;
        }
        if (crabX < .3) {
            crabDir = 1;
        }
        if (Math.random() < dt * .25) {
            crabWait = rnd(1, 3);
            crabSpeed = 0;
        }
    }
    const cr = props.cangrejo.el;
    cr.style.left = lp(crabX * 100) + "%";
    cr.classList.toggle("walk", crabWait <= 0);
    cr.querySelector("svg").style.transform = `scaleX(${crabDir})`;
    if (crabSpeed > 0)
        crabSpeed = Math.max(0, crabSpeed - dt * .15);
    /* pulpo: los ojos siguen el dedo/mouse */
    const o = props.pulpo.el.getBoundingClientRect(), t = tank.getBoundingClientRect();
    const dx = clamp((ptr.x - (o.left - t.left + o.width / 2)) / 60, -1, 1) * 2.4, dy = clamp((ptr.y - (o.top - t.top + o.height * .4)) / 60, -1, 1) * 2;
    const pl = $("pupL"), pr = $("pupR");
    if (pl) {
        pl.style.transform = `translate(${dx}px,${dy}px)`;
        pr.style.transform = `translate(${dx}px,${dy}px)`;
    }
}
/* ===== Partículas (Canvas 2D, sin librerías): burbujas, nieve marina y plancton ===== */
const PS = (() => {
    let bubbles = [], snow = [], plank = [], cv, g;
    const nz = (a, b) => Math.sin(a * 12.9898 + b * 1.7) * .45 + Math.sin(a * 5.3 - b * 2.1) * .25; /* ruido suave */
    const TAU = Math.PI * 2;
    function burst(x, y, n, big) {
        for (let i = 0; i < n && bubbles.length < 70; i++)
            bubbles.push({ x: x + rnd(-12, 12), y: y + rnd(-8, 8), r: big ? rnd(4, 11) : rnd(1.5, 5), v: rnd(30, 80), ph: rnd(0, 100), a: rnd(.35, .85) });
    }
    function ajustar() { const d = Math.min(1.5, devicePixelRatio || 1); cv.width = Math.max(2, W * d); cv.height = Math.max(2, H * d); g.setTransform(d, 0, 0, d, 0, 0); }
    function iniciar() {
        cv = document.createElement("canvas");
        cv.style.cssText = "width:100%;height:100%;display:block";
        $("p5box").appendChild(cv);
        g = cv.getContext("2d");
        ajustar();
        for (let i = 0; i < 55; i++)
            snow.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(.6, 1.9), v: rnd(4, 12), ph: rnd(0, 100) });
        let last = performance.now();
        const f = (now) => {
            requestAnimationFrame(f);
            const dt = Math.min(.05, (now - last) / 1000);
            last = now;
            g.clearRect(0, 0, W, H);
            const cx = estado.corriente.x, cy = estado.corriente.y;
            if (bubbles.length < 46 && Math.random() < .35)
                burst(Math.random() < .5 ? W * .12 : W * .86, H * .96, 1, Math.random() < .2);
            g.fillStyle = `rgba(255,255,255,${estado.noche ? .24 : .43})`;
            g.beginPath();
            for (const p of snow) {
                p.y += (p.v + cy * 30) * dt;
                p.x += nz(p.ph, T * .2) * 18 * dt + cx * 30 * dt;
                if (p.y > H) {
                    p.y = -4;
                    p.x = rnd(0, W);
                }
                if (p.x < 0)
                    p.x = W;
                if (p.x > W)
                    p.x = 0;
                g.moveTo(p.x + p.r, p.y);
                g.arc(p.x, p.y, p.r, 0, TAU);
            }
            g.fill();
            if (estado.noche) {
                if (plank.length < 40 && Math.random() < .3)
                    plank.push({ x: rnd(0, W), y: rnd(H * .1, H * .85), r: rnd(1, 2.4), life: rnd(2, 4), t: 0, ph: rnd(0, 100) });
                for (const p of plank) {
                    p.t += dt;
                    p.x += nz(p.ph, T * .3) * 20 * dt;
                    p.y -= 4 * dt;
                    const a = Math.sin(Math.min(1, p.t / p.life) * Math.PI);
                    g.fillStyle = `rgba(127,230,255,${(a * .16).toFixed(3)})`;
                    g.beginPath();
                    g.arc(p.x, p.y, p.r * 4, 0, TAU);
                    g.fill();
                    g.fillStyle = `rgba(190,245,255,${(a * .9).toFixed(3)})`;
                    g.beginPath();
                    g.arc(p.x, p.y, p.r, 0, TAU);
                    g.fill();
                }
                plank = plank.filter(p => p.t < p.life);
            }
            else
                plank = [];
            g.lineWidth = 1.4;
            for (const b of bubbles) {
                b.y -= (b.v + cy * 20) * dt;
                b.x += nz(b.ph, T * .5) * 60 * dt + cx * 50 * dt;
                g.beginPath();
                g.arc(b.x, b.y, b.r, 0, TAU);
                g.fillStyle = `rgba(255,255,255,${(b.a * .27).toFixed(3)})`;
                g.strokeStyle = `rgba(255,255,255,${b.a.toFixed(2)})`;
                g.fill();
                g.stroke();
                g.fillStyle = `rgba(255,255,255,${b.a.toFixed(2)})`;
                g.beginPath();
                g.arc(b.x - b.r * .35, b.y - b.r * .35, Math.max(.6, b.r * .22), 0, TAU);
                g.fill();
            }
            bubbles = bubbles.filter(b => b.y > -12);
        };
        requestAnimationFrame(f);
    }
    return { burst, iniciar, resize() { if (cv)
            ajustar(); } };
})();
/* ===== Interfaz: tarjetas, hora del día, controles y gestos ===== */
const foundSet = new Set(JSON.parse(store.get("pecera-tortugas") || "[]"));
/* ---------- mensajes y corazones ---------- */
let toastT;
function avisar(t, ms = 2800) { const e = $("toast"); e.textContent = t; e.classList.add("show"); clearTimeout(toastT); toastT = window.setTimeout(() => e.classList.remove("show"), ms); }
function corazon(x, y) {
    for (let i = 0; i < 5; i++) {
        const h = document.createElement("span");
        h.className = "heartf";
        h.textContent = pick(["♥", "♡", "✦"]);
        h.style.cssText = `left:${x + rnd(-24, 24)}px;top:${y}px;font-size:${rnd(12, 20)}px;animation-delay:${i * .08}s`;
        tank.appendChild(h);
        setTimeout(() => h.remove(), 2600);
    }
}
/* ---------- tarjetas ---------- */
let cardCb = null;
function lineas(el, texto) {
    el.textContent = "";
    texto.split("\n").forEach((t, i) => { const s = document.createElement("span"); s.className = "l-in"; s.textContent = t; s.style.animationDelay = i * .18 + "s"; el.appendChild(s); });
}
function abrirCarta(ico, titulo, texto, cb, boton = "Guardar en el corazón") {
    $("cardIco").textContent = ico;
    $("cardT").textContent = titulo;
    lineas($("cardP"), texto);
    $("cardOk").textContent = boton;
    cardCb = cb || null;
    $("card").classList.add("open");
    $("card").setAttribute("aria-hidden", "false");
    $("hint").style.opacity = "0";
}
function cerrarCarta() {
    if (!$("card").classList.contains("open"))
        return;
    $("card").classList.remove("open");
    $("card").setAttribute("aria-hidden", "true");
    const cb = cardCb;
    cardCb = null;
    if (cb)
        cb();
}
$("cardX").onclick = $("cardOk").onclick = cerrarCarta;
$("card").addEventListener("pointerdown", e => e.stopPropagation());
function marcador() { $("count").textContent = `🐢 ${foundSet.size}/6`; }
/* ---------- tortugas ---------- */
let abierta = null;
function abrirTortuga(c) {
    if (c.held)
        return;
    AUD.start();
    abierta = c;
    c.held = true;
    c.tsc = 1.7;
    c.face = 1;
    buzz(20);
    [523, 659, 784].forEach((f, i) => AUD.tone(f, 1, .06, "sine", 0, i * .12));
    const m = DATOS.tortugas[c.idx];
    abrirCarta(m.icono, m.nombre, m.texto, () => soltarTortuga());
}
function soltarTortuga() {
    if (!abierta)
        return;
    const c = abierta;
    abierta = null;
    c.held = false;
    c.tsc = 1;
    c.by = c.y;
    c.flee = 0;
    c.dir = Math.random() < .5 ? 1 : -1;
    c.vx = c.dir * c.maxSp;
    if (!foundSet.has(c.idx)) {
        foundSet.add(c.idx);
        c.el.classList.add("seen");
        store.set("pecera-tortugas", JSON.stringify([...foundSet]));
        marcador();
        if (foundSet.size === 6)
            setTimeout(final, 600);
    }
}
function final(page = 0) {
    const pgs = DATOS.final, p = pgs[page], ultimo = page === pgs.length - 1;
    abrirCarta("🌊", sub(p.titulo), sub(p.texto), () => { if (!ultimo)
        final(page + 1); }, ultimo ? "Volver al mar" : "Sigue leyendo");
    AUD.chime(page);
    PS.burst(W / 2, H * .9, 14, true);
}
midEl.addEventListener("pointerdown", e => {
    const t = e.target.closest(".cr");
    if (!t)
        return;
    const c = crs.find(x => x.el === t);
    if (!c)
        return;
    if (c.kind === "turtle") {
        e.stopPropagation();
        abrirTortuga(c);
    }
    else if (c.kind === "horse") {
        e.stopPropagation();
        AUD.start();
        c.el.querySelector("svg").outerHTML = horseSVG(horseRosa);
        AUD.chime(3);
        buzz(15);
        abrirCarta("🐴", "El caballito de mar", pick(DATOS.caballito));
        corazon(c.x, c.y);
    }
});
/* ---------- hora del día ---------- */
const modos = ["auto", "dia", "atardecer", "noche"], iconos = { auto: "⟳", dia: "☀️", atardecer: "🌇", noche: "🌙" };
let modo = store.get("pecera-modo") || "auto";
function temaAuto() { const h = new Date().getHours(); return h >= 6 && h < 17 ? "dia" : h >= 17 && h < 19 ? "atardecer" : "noche"; }
function aplicarTema() {
    const t = modo === "auto" ? temaAuto() : modo;
    tank.dataset.tema = t;
    estado.noche = t === "noche";
    AUD.setNight(estado.noche);
    $("themeBtn").textContent = iconos[modo];
}
$("themeBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); modo = modos[(modos.indexOf(modo) + 1) % modos.length]; store.set("pecera-modo", modo); aplicarTema(); avisar(modo === "auto" ? "Según la hora real" : "Momento: " + (modo === "dia" ? "día" : modo)); AUD.chime(2); };
$("foodBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); soltarComida(); avisar("¡A comer! 🍤", 1800); };
$("soundBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); AUD.setMute(!AUD.isMute()); $("soundBtn").textContent = AUD.isMute() ? "✕" : "♪"; };
/* ---------- gestos sobre el vidrio ---------- */
let down = null;
function pos(e) { const r = tank.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; }
tank.addEventListener("pointerdown", e => {
    AUD.start();
    const t = e.target;
    if (t.closest(".btn, .card, .count, .prop, .botella, .cr.turtle, .cr.horse"))
        return;
    const p = pos(e);
    down = { x: p.x, y: p.y, t: performance.now(), moved: false, timer: 0 };
    down.timer = window.setTimeout(() => { if (down && !down.moved) {
        llamar(down.x, down.y);
        down.timer = -1;
    } }, 550);
});
tank.addEventListener("pointermove", e => {
    const p = pos(e);
    const dx = p.x - ptr.x, dy = p.y - ptr.y;
    ptr.x = p.x;
    ptr.y = p.y;
    px = p.x / W - .5;
    py = p.y / H - .5;
    if (down && (Math.hypot(p.x - down.x, p.y - down.y) > 10)) {
        down.moved = true;
        clearTimeout(down.timer);
        estado.corriente.x = clamp(estado.corriente.x + dx * .02, -3, 3);
        estado.corriente.y = clamp(estado.corriente.y + dy * .02, -3, 3);
    }
});
function soltar(e) {
    if (!down)
        return;
    const d = down;
    down = null;
    clearTimeout(d.timer);
    if (!d.moved && d.timer !== -1 && performance.now() - d.t < 500)
        toqueVidrio(d.x, d.y);
}
tank.addEventListener("pointerup", soltar);
tank.addEventListener("pointercancel", () => { if (down) {
    clearTimeout(down.timer);
    down = null;
} });
function toqueVidrio(x, y) {
    const rp = document.createElement("i");
    rp.className = "ripple";
    rp.style.left = x + "px";
    rp.style.top = y + "px";
    tank.appendChild(rp);
    setTimeout(() => rp.remove(), 950);
    AUD.toc();
    buzz(12);
    PS.burst(x, y, 6, false);
    AMOR.corazon(x, y, 2);
    asustar(x, y, W * .5);
    $("hint").style.opacity = "0";
}
function llamar(x, y) {
    let best = null, bd = 1e9;
    for (const c of crs)
        if (c.kind === "turtle" && !c.held) {
            const d = Math.hypot(c.x - x, c.y - y);
            if (d < bd) {
                bd = d;
                best = c;
            }
        }
    if (!best)
        return;
    best.call = { x, y, t: 5 };
    AUD.tone(440, .5, .05, "sine", 660);
    buzz(30);
    avisar("¡Ven, tortuguita! 🐢", 1800);
    corazon(x, y);
    PS.burst(x, y, 5, true);
}
/* ---------- profundidad (parallax) y sacudida ---------- */
let px = 0, py = 0, cx = 0, cy = 0;
addEventListener("deviceorientation", e => { if (e.gamma == null)
    return; px = clamp(e.gamma / 40, -.5, .5); py = clamp((e.beta - 45) / 60, -.5, .5); });
let sacudio = 0;
addEventListener("devicemotion", e => { const a = e.accelerationIncludingGravity; if (!a)
    return; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); if (m > 26 && performance.now() - sacudio > 2500) {
    sacudio = performance.now();
    asustarTodo();
    PS.burst(W / 2, H * .6, 20, true);
    avisar("¡Terremoto! 🌊", 2000);
    AUD.toc();
} });
function parallax() {
    cx += (px - cx) * .06;
    cy += (py - cy) * .06;
    estado.cam.x = cx;
    estado.cam.y = cy;
    backEl.style.transform = `translate(${cx * -10}px,${cy * -8}px)`;
    midEl.style.transform = `translate(${cx * -18}px,${cy * -12}px)`;
    floorEl.style.transform = `translate(${cx * -24}px,${cy * -14}px)`;
    frontEl.style.transform = `translate(${cx * -34}px,${cy * -18}px)`;
    estado.corriente.x *= .97;
    estado.corriente.y *= .97;
    tank.style.setProperty("--cur", (1 + Math.min(2, Math.hypot(estado.corriente.x, estado.corriente.y))).toFixed(2));
}
document.addEventListener("keydown", e => { if (e.key === "Escape") {
    cerrarCarta();
} });
/* ===== Amor: corazones, botella con mensajes, botón ♡ y pantalla de carga ===== */
const AMOR = {
    corazon(x, y, k = 1) {
        for (let i = 0; i < k && tank.getElementsByClassName("heart").length < 36; i++) {
            const h = document.createElement("span");
            h.className = "heart";
            h.textContent = pick(["♡", "♥", "💗", "💕"]);
            h.style.cssText = `left:${(x + rnd(-14, 14)).toFixed(0)}px;top:${y.toFixed(0)}px;font-size:${rnd(12, 24).toFixed(0)}px;--dx:${rnd(-30, 30).toFixed(0)}px;animation-delay:${(i * .09).toFixed(2)}s`;
            h.addEventListener("animationend", () => h.remove());
            tank.appendChild(h);
        }
    },
    frase() { return pick(DATOS.amor || ["Te quiero mucho."]); }
};
function crearBotella() {
    const el = document.createElement("div");
    el.className = "botella";
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "Botella con un mensaje");
    el.innerHTML = `<svg viewBox="0 0 60 40"><g transform="rotate(-18 30 20)"><rect x="8" y="12" width="36" height="16" rx="7" fill="#bfeee6" fill-opacity=".75" stroke="#fff" stroke-opacity=".8"/><rect x="40" y="15" width="12" height="10" rx="3" fill="#bfeee6" fill-opacity=".75" stroke="#fff" stroke-opacity=".8"/><rect x="50" y="16" width="6" height="8" rx="2" fill="#c68a4a"/><rect x="14" y="16" width="22" height="8" rx="2" fill="#fff7dd"/><path d="M17 20h16" stroke="#e06a8a" stroke-width="1.6"/></g></svg>`;
    el.addEventListener("pointerdown", e => e.stopPropagation());
    el.addEventListener("click", e => {
        e.stopPropagation();
        AUD.start();
        AUD.chime(2);
        buzz(15);
        el.style.display = "none";
        abrirCarta("💌", "Mensaje en una botella", AMOR.frase(), () => { AMOR.corazon(W / 2, H * .6, 6); }, "Guardar en el corazón");
        setTimeout(() => { el.style.display = ""; el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }, 30000);
    });
    tank.appendChild(el);
}
function iniciarAmor() {
    crearBotella();
    $("loveBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); AUD.arpeggio(); buzz(20); AMOR.corazon(W / 2, H * .82, 8); avisar("♡ " + AMOR.frase(), 4200); };
    $("musicBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); if (AUD.isMute()) {
        AUD.setMute(false);
        $("soundBtn").textContent = "♪";
    } avisar("🎵 " + AUD.siguientePista(), 2400); };
    /* de vez en cuando una tortuga suelta un corazón */
    setInterval(() => {
        if (document.hidden)
            return;
        const t = crs.filter(c => c.kind === "turtle");
        if (t.length) {
            const c = pick(t);
            AMOR.corazon(c.x, c.y - 10, 1);
        }
    }, 5200);
}
/* pantalla de carga: espera a las imágenes 3D y muestra un primer mensaje */
function terminarCarga() {
    const t0 = performance.now(), c = $("carga");
    const revisar = () => {
        const t = performance.now() - t0;
        if ((spritesPend === 0 && t > 900) || t > 4500) {
            c.classList.add("fuera");
            setTimeout(() => c.remove(), 900);
            setTimeout(() => avisar("♡ " + AMOR.frase(), 4200), 1200);
        }
        else
            setTimeout(revisar, 100);
    };
    revisar();
}
/* ===== Arranque ===== */
function medir() { W = tank.clientWidth; H = tank.clientHeight; }
function iniciar() {
    medir();
    $("days").textContent = `día ${dias} junto a ti ♡`;
    buildScenery();
    crearProps();
    crearCriaturas();
    marcador();
    aplicarTema();
    iniciarMar3D();
    iniciarCausticas();
    PS.iniciar();
    iniciarAmor();
    terminarCarga();
    addEventListener("resize", () => { medir(); fitAll(); PS.resize(); });
    let last = performance.now();
    const bucle = (now) => {
        const dt = Math.min(.05, (now - last) / 1000);
        last = now;
        T += dt;
        actualizarCriaturas(dt);
        actualizarProps(dt);
        parallax();
        requestAnimationFrame(bucle);
    };
    requestAnimationFrame(bucle);
    if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
        navigator.serviceWorker.register("sw.js").catch(() => { });
}
iniciar();
