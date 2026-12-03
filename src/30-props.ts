/* ===== Objetos del fondo con los que se puede jugar: almeja, cofre, estrellas, cangrejo, pulpo ===== */
const ptr = { x: W / 2, y: H / 2 };
interface Prop { el: HTMLElement; x: number; y: number; w: number }
const props: { [k: string]: Prop } = {};
let crabX = .5, crabDir = 1, crabWait = 2, crabSpeed = 0, clamT = 5, octT = 8;

function nuevoProp(id: string, clase: string, svg: string, xp: number, yp: number, wp: number, label: string): HTMLButtonElement {
  const b = document.createElement("button"); b.type = "button"; b.className = "prop " + clase; b.innerHTML = svg; b.setAttribute("aria-label", label);
  b.style.left = lp(xp) + "%"; b.style.top = lp(yp) + "%"; b.style.width = wp + "%"; floorEl.appendChild(b);
  props[id] = { el: b, x: xp, y: yp, w: wp }; return b;
}
const clamSVG = `<svg viewBox="0 0 60 46"><path d="M4 34Q30 54 56 34Q52 22 30 22Q8 22 4 34Z" fill="#f1a9bc" stroke="#9a4a62" stroke-width="2" stroke-linejoin="round"/><path d="M14 34l4 8M24 36l2 10M36 36l-2 10M46 34l-4 8" stroke="#c97a92" stroke-width="1.6" stroke-linecap="round"/>
  <circle class="pearl" cx="30" cy="28" r="6" fill="#fff" stroke="#d8c8e8" stroke-width="1.4"/><circle class="pearl" cx="28" cy="26" r="1.8" fill="#fff"/>
  <g class="clam-top"><path d="M4 34Q8 6 30 6Q52 6 56 34Q30 24 4 34Z" fill="#f8c4d0" stroke="#9a4a62" stroke-width="2" stroke-linejoin="round"/><path d="M30 8v22M20 10l4 20M40 10l-4 20M12 16l8 14M48 16l-8 14" stroke="#e08fa8" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></svg>`;
const chestSVG = `<svg viewBox="0 0 70 56"><rect x="6" y="24" width="58" height="28" rx="3" fill="#a86a3a" stroke="#5a3418" stroke-width="2"/><path d="M6 36h58M22 24v28M48 24v28" stroke="#5a3418" stroke-width="2" opacity=".6"/>
  <g class="coins"><ellipse cx="22" cy="24" rx="8" ry="3" fill="#f4d06f" stroke="#a8782a"/><ellipse cx="38" cy="22" rx="9" ry="3.4" fill="#ffe27a" stroke="#a8782a"/><ellipse cx="52" cy="24" rx="7" ry="3" fill="#f4d06f" stroke="#a8782a"/><circle cx="36" cy="18" r="2" fill="#fff"/></g>
  <g class="lid"><path d="M6 24Q6 4 35 4Q64 4 64 24Z" fill="#c08046" stroke="#5a3418" stroke-width="2"/><path d="M22 6v18M48 6v18" stroke="#5a3418" stroke-width="2" opacity=".6"/><rect x="31" y="20" width="8" height="9" rx="1.5" fill="#f4d06f" stroke="#7a5416"/></g></svg>`;
const starfishSVG = (col: string) => `<svg viewBox="-20 -20 40 40">${starSvg(0, 0, 17, col)}</svg>`;
const crabSVG = `<svg viewBox="0 0 46 34"><g class="legs"><path d="M12 22l-8 7M17 25l-5 7M34 22l8 7M29 25l5 7" stroke="#e5604f" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>
  <path d="M10 17l-7 -9l6 -2M36 17l7 -9l-6 -2" stroke="#ee6b5b" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="4" cy="7" r="4" fill="#ee6b5b" stroke="#a33" stroke-width="1"/><circle cx="42" cy="7" r="4" fill="#ee6b5b" stroke="#a33" stroke-width="1"/>
  <ellipse cx="23" cy="20" rx="15" ry="10" fill="#ee6b5b" stroke="#a33" stroke-width="1.4"/><path d="M15 26q8 4 16 0" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>
  <path d="M17 11v-4M29 11v-4" stroke="#a33" stroke-width="2"/><circle cx="17" cy="6" r="3.2" fill="#fff"/><circle cx="29" cy="6" r="3.2" fill="#fff"/><circle cx="17.6" cy="6.4" r="1.6" fill="#222"/><circle cx="29.6" cy="6.4" r="1.6" fill="#222"/></svg>`;
function octoSVG(): string {
  let t = ""; for (let i = 0; i < 6; i++) { const x = 28 + i * 11; t += `<path class="tent" style="animation-delay:${-i * .4}s;stroke:var(--oc)" d="M${x} 56q${i % 2 ? 12 : -12} 16 ${i % 2 ? -4 : 4} 30q-4 8 ${i % 2 ? 8 : -8} 10" stroke-width="9" fill="none" stroke-linecap="round"/>`; }
  return `<svg viewBox="0 0 110 100" style="--oc:#c77dff">${t}<ellipse cx="55" cy="38" rx="31" ry="29" style="fill:var(--oc)" stroke="#5a2a8a" stroke-width="2.6"/><ellipse cx="42" cy="22" rx="11" ry="5" fill="#fff" opacity=".35" transform="rotate(-24 42 22)"/>
  <circle cx="68" cy="26" r="3" fill="#fff" opacity=".35"/><circle cx="74" cy="34" r="2" fill="#fff" opacity=".3"/>
  <circle cx="44" cy="42" r="9" fill="#fff" stroke="#5a2a8a" stroke-width="1.6"/><circle cx="68" cy="42" r="9" fill="#fff" stroke="#5a2a8a" stroke-width="1.6"/>
  <circle class="pup" id="pupL" cx="44" cy="43" r="4.6" fill="#1a1230"/><circle class="pup" id="pupR" cx="68" cy="43" r="4.6" fill="#1a1230"/>
  <ellipse cx="36" cy="54" rx="6" ry="3.4" fill="#ff8fb0" opacity=".75"/><ellipse cx="76" cy="54" rx="6" ry="3.4" fill="#ff8fb0" opacity=".75"/><path d="M50 56q5 4 10 0" stroke="#5a2a8a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}

function crearProps(): void {
  nuevoProp("almeja", "clam", clamSVG, 30, 96, 13, "Almeja con perla").onclick = () => tocarAlmeja();
  nuevoProp("cofre", "chest", chestSVG, 70, 95.5, 15, "Cofre del tesoro").onclick = () => tocarCofre();
  nuevoProp("estrella1", "star", starfishSVG("#ff9fb7"), 12, 97.5, 10, "Estrella de mar").onclick = (e) => tocarEstrella(e.currentTarget as HTMLElement);
  nuevoProp("estrella2", "star", starfishSVG("#ffb86a"), 88, 98, 8, "Estrella de mar").onclick = (e) => tocarEstrella(e.currentTarget as HTMLElement);
  nuevoProp("cangrejo", "crab", crabSVG, 50, 98, 11, "Cangrejo").onclick = () => tocarCangrejo();
  nuevoProp("pulpo", "oct", octoSVG(), 90, 63, 22, "Pulpo").onclick = () => tocarPulpo();
}

function tocarAlmeja(): void {
  const c = props.almeja.el; AUD.wake();
  if (!c.classList.contains("open")) { c.classList.add("open"); AUD.chime(2); clamT = 7; return; }
  const p = props.almeja; PS.burst(W * .3, H * .93, 10, true); AUD.arpeggio(); buzz(20);
  abrirCarta("🦪", "La perla", pick(DATOS.almeja)); clamT = 4;
}
let cofreN = 0;
function tocarCofre(): void {
  const c = props.cofre.el; AUD.wake(); c.classList.add("open"); AUD.chime(4); buzz(20); PS.burst(W * .7, H * .9, 12, true);
  const t = DATOS.cofre[cofreN++ % DATOS.cofre.length]; setTimeout(() => abrirCarta("🧰", "Del cofre del tesoro", t, () => c.classList.remove("open")), 500);
}
let estN = 0;
function tocarEstrella(el: HTMLElement): void {
  AUD.wake(); el.classList.remove("wig"); void el.offsetWidth; el.classList.add("wig"); AUD.chime(estN++); buzz(10); avisar(pick(DATOS.estrella));
  const r = el.getBoundingClientRect(), t = tank.getBoundingClientRect(); corazon(r.left - t.left + r.width / 2, r.top - t.top);
}
function tocarCangrejo(): void { crabWait = 0; crabSpeed = .5; crabDir = Math.random() < .5 ? -1 : 1; AUD.tone(900, .08, .05, "square"); AUD.tone(700, .08, .04, "square", 0, .1); }
function tocarPulpo(): void {
  const o = props.pulpo.el; AUD.wake(); const svg = o.querySelector("svg") as SVGElement;
  svg.style.setProperty("--oc", pick(["#ff8fb5", "#7fc4ff", "#ffd36b", "#8fe8b0", "#c77dff", "#ff9a7a"]));
  const r = o.getBoundingClientRect(), t = tank.getBoundingClientRect(), ink = document.createElement("i"); ink.className = "ink";
  ink.style.cssText = `left:${r.left - t.left - 20}px;top:${r.top - t.top + r.height * .2}px;width:${r.width * 1.2}px;height:${r.width * 1.2}px`; tank.appendChild(ink); setTimeout(() => ink.remove(), 2300);
  AUD.tone(300, .4, .07, "sine", 120); buzz(25); abrirCarta("🐙", "El pulpo", pick(DATOS.pulpo));
}

function actualizarProps(dt: number): void {
  /* almeja: se abre y cierra sola */
  clamT -= dt; if (clamT <= 0) { props.almeja.el.classList.toggle("open"); clamT = props.almeja.el.classList.contains("open") ? 6 : rnd(8, 14); }
  /* cangrejo: camina por la arena */
  crabWait -= dt;
  if (crabWait <= 0) { crabX += crabDir * (crabSpeed || .035) * dt; if (crabX > .78) { crabDir = -1; } if (crabX < .3) { crabDir = 1; } if (Math.random() < dt * .25) { crabWait = rnd(1, 3); crabSpeed = 0; } }
  const cr = props.cangrejo.el; cr.style.left = lp(crabX * 100) + "%"; cr.classList.toggle("walk", crabWait <= 0);
  (cr.querySelector("svg") as SVGElement).style.transform = `scaleX(${crabDir})`; if (crabSpeed > 0) crabSpeed = Math.max(0, crabSpeed - dt * .15);
  /* pulpo: los ojos siguen el dedo/mouse */
  const o = props.pulpo.el.getBoundingClientRect(), t = tank.getBoundingClientRect();
  const dx = clamp((ptr.x - (o.left - t.left + o.width / 2)) / 60, -1, 1) * 2.4, dy = clamp((ptr.y - (o.top - t.top + o.height * .4)) / 60, -1, 1) * 2;
  const pl = $("pupL"), pr = $("pupR"); if (pl) { pl.style.transform = `translate(${dx}px,${dy}px)`; pr.style.transform = `translate(${dx}px,${dy}px)`; }
}
