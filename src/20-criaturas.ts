/* ===== Criaturas: dibujos SVG de lado + comportamiento (boids, medusas, tortugas...) ===== */
type Kind = "turtle" | "fish" | "puffer" | "jelly" | "horse" | "manta";
interface Cr {
  kind: Kind; el: HTMLElement; x: number; y: number; vx: number; vy: number; wFrac: number; ratio: number; d: number; ph: number;
  school: number; idx: number; held: boolean; sc: number; tsc: number; flee: number; maxSp: number; tilt: number; face: number; dir: number;
  by: number; spr?: HTMLImageElement; call?: { x: number; y: number; t: number }; wait?: number; anchor?: number; rosa?: boolean;
}
interface Food { el: HTMLElement; x: number; y: number; v: number; ph: number }

function turtleSVG(c: any): string {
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
function fishSVG(c: any): string {
  return `<svg viewBox="0 0 100 64"><g class="tail"><path d="M24 32L-2 12Q8 32 -2 52Z" fill="${c.fin}" stroke="${c.line}" stroke-width="2.2" stroke-linejoin="round"/></g>
  <path d="M38 14q14 -14 30 -2z" fill="${c.fin}" stroke="${c.line}" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="52" cy="33" rx="34" ry="21" fill="${c.body}" stroke="${c.line}" stroke-width="2.6"/>
  <clipPath id="fc${c.id}"><ellipse cx="52" cy="33" rx="34" ry="21"/></clipPath>
  <g clip-path="url(#fc${c.id})"><path d="M44 8h8v50h-8zM62 8h6v50h-6z" fill="${c.stripe}" opacity=".85"/><ellipse cx="50" cy="46" rx="26" ry="10" fill="#fff" opacity=".25"/></g>
  <g class="tail" style="--td:.8s"><path d="M52 40q6 10 14 8q-2 -8 -10 -10z" fill="${c.fin}" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/></g>
  <circle cx="72" cy="28" r="4.4" fill="#12324a"/><circle cx="73.6" cy="26.6" r="1.6" fill="#fff"/><ellipse cx="70" cy="38" rx="4.6" ry="2.8" fill="#ff9fb0" opacity=".7"/>
  <path d="M82 36q3 2.4 5 0" stroke="${c.line}" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
}
function pufferSVG(): string {
  let sp = ""; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; sp += `<circle cx="${(46 + Math.cos(a) * 26).toFixed(1)}" cy="${(40 + Math.sin(a) * 26).toFixed(1)}" r="2.2" fill="#b88340"/>`; }
  return `<svg viewBox="0 0 110 80"><g class="tail"><path d="M18 40L2 28Q8 40 2 52Z" fill="#e7b370" stroke="#7a4f22" stroke-width="2.2" stroke-linejoin="round"/></g>
  <circle cx="46" cy="40" r="28" fill="#f2c27f" stroke="#7a4f22" stroke-width="2.8"/>${sp}<ellipse cx="44" cy="54" rx="20" ry="10" fill="#fff0cc" opacity=".8"/>
  <g class="tail" style="--td:.6s"><path d="M44 42q8 12 18 6q-4 -10 -14 -10z" fill="#e7b370" stroke="#7a4f22" stroke-width="2" stroke-linejoin="round"/></g>
  <circle cx="64" cy="32" r="5.2" fill="#fff" stroke="#7a4f22" stroke-width="1.6"/><circle cx="65.4" cy="32.4" r="3" fill="#12324a"/><ellipse cx="62" cy="46" rx="5" ry="3" fill="#ff9fb0" opacity=".7"/><ellipse cx="73" cy="44" rx="4" ry="3" fill="#a8672f"/></svg>`;
}
function jellySVG(c: any): string {
  let t = ""; for (let i = 0; i < 5; i++) t += `<path class="tent" style="animation-delay:${-i * .35}s" d="M${18 + i * 11} 56q-6 14 0 26t0 24" stroke="${c.t}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 90 120">${t}<g class="dome"><path d="M8 56C8 8 82 8 82 56Q45 66 8 56Z" fill="${c.body}" stroke="${c.line}" stroke-width="2.6" stroke-linejoin="round" opacity=".95"/>
  <ellipse cx="34" cy="24" rx="12" ry="5" fill="#fff" opacity=".5" transform="rotate(-24 34 24)"/><circle cx="34" cy="46" r="3" fill="#2a2140"/><circle cx="56" cy="46" r="3" fill="#2a2140"/>
  <ellipse cx="26" cy="52" rx="5" ry="3" fill="#ff8fb0" opacity=".7"/><ellipse cx="64" cy="52" rx="5" ry="3" fill="#ff8fb0" opacity=".7"/></g></svg>`;
}
function horseSVG(c: any): string {
  const d = "M34 30 C36 54 22 58 26 78 C29 96 14 100 14 88 C14 80 24 80 24 88";
  return `<svg viewBox="0 0 60 112"><path d="${d}" stroke="${c.line}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c.body}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M29 42h9M27 54h9M26 66h8" stroke="${c.line}" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>
  <g class="horse-t"><path d="M25 40q-13 6 -9 19q9 -4 11 -13z" fill="${c.fin}" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/></g>
  <path d="M30 16l-5 -7l7 2l0 -8l6 7z" fill="${c.fin}" stroke="${c.line}" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="38" cy="25" r="12" fill="${c.body}" stroke="${c.line}" stroke-width="2.4"/><path d="M46 22L58 27Q60 32 55 33L46 31z" fill="${c.body}" stroke="${c.line}" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="41" cy="22" r="3" fill="#12324a"/><circle cx="42" cy="21" r="1" fill="#fff"/><ellipse cx="42" cy="31" rx="3.4" ry="2" fill="#ff9fb0" opacity=".75"/></svg>`;
}
function mantaSVG(): string {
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

const crs: Cr[] = [];
let foods: Food[] = [];
const scares: { x: number; y: number }[] = [];

function addCr(kind: Kind, svg: string, wFrac: number, ratio: number, o: Partial<Cr>): Cr {
  const el = document.createElement("div"); el.className = "cr " + kind; el.innerHTML = svg; midEl.appendChild(el);
  const d = o.d ?? 1;
  const c: Cr = Object.assign({ kind, el, x: rnd(0, W), y: rnd(H * .2, H * .7), vx: 0, vy: 0, wFrac, ratio, d, ph: rnd(0, 7), school: -1, idx: 0, held: false, sc: 1, tsc: 1, flee: 0, maxSp: 40, tilt: 0, face: 1, dir: Math.random() < .5 ? 1 : -1, by: 0 }, o) as Cr;
  c.by = c.y; c.vx = c.dir * c.maxSp * .6;
  const bl = (1 - d) * 2.4; el.style.filter = (bl > .6 ? `blur(${bl.toFixed(2)}px) ` : "") + `brightness(${(0.8 + 0.2 * d).toFixed(2)})`;
  crs.push(c); return c;
}
const sizeOf = (c: Cr): number => W * c.wFrac * c.d;
function fitAll(): void { for (const c of crs) c.el.style.width = sizeOf(c) + "px"; }

/* imagen propia opcional: si existe img/<nombre>.png reemplaza el dibujo (mirando a la derecha) */
function crearCriaturas(): void {
  DATOS.tortugas.slice(0, 6).forEach((_: any, i: number) => {
    const c = addCr("turtle", turtleSVG(turtleCols[i]), .25, .6, { maxSp: rnd(18, 28), idx: i, d: 1, y: H * (.2 + i * .09), by: H * (.2 + i * .09) });
    c.el.setAttribute("role", "button"); c.el.setAttribute("aria-label", DATOS.tortugas[i].nombre);
    if (foundSet.has(i)) c.el.classList.add("seen");
    sprite(c, ["tortuga2", "tortuga1", "tortuga3", "tortuga4", "tortuga2", "tortuga3"][i], i > 3 ? 40 + i * 25 : 0);
  });
  /* dos cardúmenes + peces sueltos */
  for (let s = 0; s < 2; s++) {
    const cx = rnd(W * .2, W * .8), cy = rnd(H * .25, H * .55);
    for (let i = 0; i < 8; i++) {
      const col = fishCols[s * 2], c = addCr("fish", fishSVG(Object.assign({ id: s * 10 + i }, col)), .07, .64, { school: s, maxSp: 70 + s * 10, d: rnd(.75, .95), x: cx + rnd(-40, 40), y: cy + rnd(-40, 40) });
      c.vx = rnd(-30, 30); c.vy = rnd(-10, 10); sprite(c, s ? "pezazul" : "payaso");
    }
  }
  for (let i = 0; i < 4; i++) sprite(addCr("fish", fishSVG(Object.assign({ id: 100 + i }, fishCols[i])), rnd(.09, .13), .64, { maxSp: rnd(50, 80), d: rnd(.9, 1.1) }), i % 2 ? "pezazul" : "payaso", i > 1 ? 45 : 0);
  sprite(addCr("puffer", pufferSVG(), .14, .73, { maxSp: 26, y: H * .55, d: 1 }), "globo");
  jellyCols.forEach((jc, i) => sprite(addCr("jelly", jellySVG(jc), .13, 1, { maxSp: 0, d: rnd(.8, 1), x: W * (.15 + i * .24), y: H * rnd(.25, .8), ph: rnd(0, 7) }), "medusa", [0, 70, 150, 250][i % 4]));
  const h = addCr("horse", horseSVG(horseCol), .09, 2.6, { maxSp: 14, d: .95, x: W * .42, y: H * .8, anchor: 0 }); h.el.setAttribute("role", "button"); h.el.setAttribute("aria-label", "Caballito de mar"); sprite(h, "caballito");
  sprite(addCr("manta", mantaSVG(), .3, 1, { maxSp: 14, d: .55, x: -W * .3, y: H * .17, dir: 1, wait: 6 }), "manta");
  fitAll();
}

const horseAnchors = [[.43, .8], [.62, .76], [.2, .72], [.55, .5]];

/* ===== asustar peces (toque en el vidrio, sacudida) ===== */
function asustar(x: number, y: number, radio: number): void {
  for (const c of crs) {
    if (c.kind !== "fish" && c.kind !== "puffer" && c.kind !== "horse") continue;
    const dx = c.x - x, dy = c.y - y, d = Math.hypot(dx, dy);
    if (d < radio) { c.flee = 1.4; const k = (radio - d) / radio * 260 / (d + 1); c.vx += dx * k; c.vy += dy * k; if (c.kind === "puffer") c.tsc = 1.4; }
  }
}
function asustarTodo(): void { asustar(W / 2, H / 2, W * 2); }

/* ===== comida ===== */
function soltarComida(): void {
  AUD.wake(); AUD.bloop(); buzz(10);
  for (let i = 0; i < 8; i++) setTimeout(() => {
    const el = document.createElement("i"); el.className = "food"; tank.appendChild(el);
    foods.push({ el, x: rnd(W * .2, W * .8), y: H * .05, v: rnd(34, 52), ph: rnd(0, 7) });
  }, i * 130);
}
function comer(f: Food): void { f.el.remove(); foods = foods.filter(x => x !== f); PS.burst(f.x, f.y, 2, false); AUD.tone(rnd(700, 1000), .15, .04); }
function nearestFood(c: Cr): Food | null {
  let best: Food | null = null, bd = 1e9;
  for (const f of foods) { const d = Math.hypot(f.x - c.x, f.y - c.y); if (d < bd) { bd = d; best = f; } }
  return best;
}

/* ===== actualización por cuadro ===== */
function actualizarCriaturas(dt: number): void {
  const fishes = crs.filter(c => c.kind === "fish");
  const cur = estado.corriente;
  for (const c of crs) {
    const w = sizeOf(c), h = w * c.ratio;
    if (c.held) { c.x += (W / 2 - c.x) * dt * 5; c.y += (H * .3 - c.y) * dt * 5; c.sc += (c.tsc - c.sc) * dt * 6; c.vx = c.vy = 0; renderCr(c, w, h); continue; }
    c.sc += (c.tsc - c.sc) * dt * 4; if (c.flee > 0) { c.flee -= dt; if (c.flee <= 0) c.tsc = 1; }
    const food = (c.kind === "fish" || c.kind === "turtle" || c.kind === "puffer") && c.flee <= 0 ? nearestFood(c) : null;

    switch (c.kind) {
      case "fish": {
        let sx = 0, sy = 0, ax = 0, ay = 0, cx = 0, cy = 0, n = 0;
        if (c.school >= 0) for (const o of fishes) {
          if (o === c || o.school !== c.school) continue;
          const dx = o.x - c.x, dy = o.y - c.y, d2 = dx * dx + dy * dy; if (d2 > 120 * 120) continue;
          n++; ax += o.vx; ay += o.vy; cx += o.x; cy += o.y; if (d2 < 26 * 26) { sx -= dx; sy -= dy; }
        }
        if (n) { ax /= n; ay /= n; cx = cx / n - c.x; cy = cy / n - c.y; c.vx += ((ax - c.vx) * .9 + cx * .7 + sx * 2.2) * dt; c.vy += ((ay - c.vy) * .9 + cy * .7 + sy * 2.2) * dt; }
        c.vx += Math.cos(T * .7 + c.ph * 3) * 14 * dt; c.vy += Math.sin(T * .9 + c.ph * 2) * 10 * dt;
        if (food) { c.vx += (food.x - c.x) * dt * 2.4; c.vy += (food.y - c.y) * dt * 2.4; if (Math.hypot(food.x - c.x, food.y - c.y) < w * .35) comer(food); }
        steerBounds(c, dt, 40, H * .1, H * .8);
        limitSpeed(c, c.flee > 0 ? 2.8 : 1, 0.45);
        break;
      }
      case "puffer": {
        c.vx += Math.cos(T * .5 + c.ph) * 8 * dt; c.vy += Math.sin(T * .6 + c.ph) * 6 * dt;
        if (food) { c.vx += (food.x - c.x) * dt * 1.8; c.vy += (food.y - c.y) * dt * 1.8; if (Math.hypot(food.x - c.x, food.y - c.y) < w * .4) comer(food); }
        steerBounds(c, dt, 60, H * .15, H * .78); limitSpeed(c, c.flee > 0 ? 3 : 1, .35); break;
      }
      case "turtle": {
        if (c.call && c.call.t > 0) { c.call.t -= dt; c.vx += (clamp((c.call.x - c.x) * .8, -70, 70) - c.vx) * dt * 1.6; c.vy += (clamp((c.call.y - c.y) * .8, -50, 50) - c.vy) * dt * 1.6; }
        else if (food) { c.vx += (clamp((food.x - c.x) * .9, -60, 60) - c.vx) * dt * 1.4; c.vy += (clamp((food.y - c.y) * .9, -40, 40) - c.vy) * dt * 1.4; if (Math.hypot(food.x - c.x, food.y - c.y) < w * .3) comer(food); }
        else {
          c.vx += (c.dir * c.maxSp - c.vx) * dt * .8; c.vy += ((c.by - c.y) * .25 + Math.sin(T * .35 + c.ph) * 6 - c.vy) * dt;
          if (c.x > W + w * .4 && c.dir > 0) { c.dir = -1; c.by = rnd(H * .18, H * .7); } else if (c.x < -w * .4 && c.dir < 0) { c.dir = 1; c.by = rnd(H * .18, H * .7); }
        }
        const sp = Math.min(1, Math.hypot(c.vx, c.vy) / 60); c.el.style.setProperty("--fd", (2 - sp * 1.1).toFixed(2) + "s");
        break;
      }
      case "jelly": {
        const p = T * 1.25 + c.ph, thrust = Math.pow(Math.max(0, Math.sin(p)), 2);
        c.vy += (-thrust * 70 + 14) * dt; c.vy *= 1 - dt * .9; c.vx += (cur.x * 30 + Math.sin(T * .3 + c.ph) * 10 - c.vx) * dt * .6;
        if (c.y < -h) { c.y = H * 1.02; c.x = rnd(W * .1, W * .9); c.vy = 0; } if (c.y > H * 1.1) c.y = H * 1.1;
        if (c.x < -w) c.x = W + w * .5; if (c.x > W + w) c.x = -w * .5;
        break;
      }
      case "horse": {
        const a = horseAnchors[c.anchor!], tx = a[0] * W, ty = a[1] * H;
        c.wait = (c.wait ?? 3) - dt; if (c.wait! <= 0) { c.anchor = (c.anchor! + 1 + Math.floor(Math.random() * 2)) % horseAnchors.length; c.wait = rnd(6, 12); }
        c.vx += ((tx - c.x) * .35 - c.vx) * dt; c.vy += ((ty - c.y) * .35 + Math.sin(T * 1.2 + c.ph) * 6 - c.vy) * dt;
        c.face = c.vx >= 0 ? 1 : -1; break;
      }
      case "manta": {
        if (c.wait! > 0) { c.wait! -= dt; c.vx = 0; c.vy = 0; break; }
        c.vx = c.dir * c.maxSp; c.vy = Math.sin(T * .3) * 6; c.x += 0;
        if ((c.dir > 0 && c.x > W + w) || (c.dir < 0 && c.x < -w)) { c.dir = -c.dir; c.wait = rnd(8, 20); c.by = rnd(H * .1, H * .35); c.y = c.by; }
        break;
      }
    }
    /* integración */
    c.x += (c.vx + (c.kind === "fish" ? cur.x * 20 : 0)) * dt; c.y += (c.vy + (c.kind === "fish" ? cur.y * 20 : 0)) * dt;
    if (c.kind === "turtle" || c.kind === "fish" || c.kind === "puffer" || c.kind === "manta") { if (Math.abs(c.vx) > 6) c.face = c.vx > 0 ? 1 : -1; }
    else if (c.kind === "jelly") c.face = 1;
    const target = c.kind === "horse" ? clamp(c.vy / 80, -.3, .3) * -1 : clamp(c.vy / Math.max(30, Math.abs(c.vx)), -.55, .55);
    c.tilt += (target - c.tilt) * dt * 4;
    renderCr(c, w, h);
  }
  /* comida cayendo */
  foods.forEach(f => { f.y += f.v * dt; f.x += Math.sin(T * 2 + f.ph) * 8 * dt; f.el.style.transform = `translate(${f.x}px,${f.y}px)`; });
  foods = foods.filter(f => { if (f.y > H * .93) { f.el.remove(); return false; } return true; });
}
function steerBounds(c: Cr, dt: number, m: number, yMin: number, yMax: number): void {
  if (c.x < m) c.vx += 160 * dt; if (c.x > W - m) c.vx -= 160 * dt; if (c.y < yMin) c.vy += 120 * dt; if (c.y > yMax) c.vy -= 120 * dt;
}
function limitSpeed(c: Cr, mult: number, minF: number): void {
  const sp = Math.hypot(c.vx, c.vy) || 1, max = c.maxSp * mult, min = c.maxSp * minF;
  const k = sp > max ? max / sp : sp < min ? min / sp : 1; c.vx *= k; c.vy *= k;
}
function renderCr(c: Cr, w: number, h: number): void {
  animSpr(c);
  const rot = c.kind === "jelly" ? Math.sin(T * 1.25 + c.ph) * .08 : c.tilt;
  c.el.style.transform = `translate(${(c.x - w / 2).toFixed(1)}px,${(c.y - h / 2).toFixed(1)}px) scaleX(${c.face}) rotate(${rot.toFixed(3)}rad) scale(${c.sc.toFixed(3)})`;
}
