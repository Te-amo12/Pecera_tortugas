/* ===== Interfaz: tarjetas, hora del día, controles y gestos ===== */
const foundSet = new Set<number>(JSON.parse(store.get("pecera-tortugas") || "[]"));

/* ---------- mensajes y corazones ---------- */
let toastT: number;
function avisar(t: string, ms = 2800): void { const e = $("toast"); e.textContent = t; e.classList.add("show"); clearTimeout(toastT); toastT = window.setTimeout(() => e.classList.remove("show"), ms); }
function corazon(x: number, y: number): void {
  for (let i = 0; i < 5; i++) { const h = document.createElement("span"); h.className = "heartf"; h.textContent = pick(["♥", "♡", "✦"]); h.style.cssText = `left:${x + rnd(-24, 24)}px;top:${y}px;font-size:${rnd(12, 20)}px;animation-delay:${i * .08}s`; tank.appendChild(h); setTimeout(() => h.remove(), 2600); }
}

/* ---------- tarjetas ---------- */
let cardCb: (() => void) | null = null;
function lineas(el: HTMLElement, texto: string): void {
  el.textContent = ""; texto.split("\n").forEach((t, i) => { const s = document.createElement("span"); s.className = "l-in"; s.textContent = t; s.style.animationDelay = i * .18 + "s"; el.appendChild(s); });
}
function abrirCarta(ico: string, titulo: string, texto: string, cb?: () => void, boton = "Guardar en el corazón"): void {
  $("cardIco").textContent = ico; $("cardT").textContent = titulo; lineas($("cardP"), texto); $("cardOk").textContent = boton; cardCb = cb || null;
  $("card").classList.add("open"); $("card").setAttribute("aria-hidden", "false"); $("hint").style.opacity = "0";
}
function cerrarCarta(): void {
  if (!$("card").classList.contains("open")) return;
  $("card").classList.remove("open"); $("card").setAttribute("aria-hidden", "true");
  const cb = cardCb; cardCb = null; if (cb) cb();
}
$("cardX").onclick = $("cardOk").onclick = cerrarCarta;
$("card").addEventListener("pointerdown", e => e.stopPropagation());

function marcador(): void { $("count").textContent = `🐢 ${foundSet.size}/6`; }

/* ---------- tortugas ---------- */
let abierta: Cr | null = null;
function abrirTortuga(c: Cr): void {
  if (c.held) return; AUD.start(); abierta = c; c.held = true; c.tsc = 1.7; c.face = 1; buzz(20); [523, 659, 784].forEach((f, i) => AUD.tone(f, 1, .06, "sine", 0, i * .12));
  const m = DATOS.tortugas[c.idx]; abrirCarta(m.icono, m.nombre, m.texto, () => soltarTortuga());
}
function soltarTortuga(): void {
  if (!abierta) return; const c = abierta; abierta = null; c.held = false; c.tsc = 1; c.by = c.y; c.flee = 0; c.dir = Math.random() < .5 ? 1 : -1; c.vx = c.dir * c.maxSp;
  if (!foundSet.has(c.idx)) {
    foundSet.add(c.idx); c.el.classList.add("seen"); store.set("pecera-tortugas", JSON.stringify([...foundSet])); marcador();
    if (foundSet.size === 6) setTimeout(final, 600);
  }
}
function final(page = 0): void {
  const pgs = DATOS.final, p = pgs[page], ultimo = page === pgs.length - 1;
  abrirCarta("🌊", sub(p.titulo), sub(p.texto), () => { if (!ultimo) final(page + 1); }, ultimo ? "Volver al mar" : "Sigue leyendo");
  AUD.chime(page); PS.burst(W / 2, H * .9, 14, true);
}
midEl.addEventListener("pointerdown", e => {
  const t = (e.target as HTMLElement).closest(".cr") as HTMLElement | null; if (!t) return;
  const c = crs.find(x => x.el === t); if (!c) return;
  if (c.kind === "turtle") { e.stopPropagation(); abrirTortuga(c); }
  else if (c.kind === "horse") { e.stopPropagation(); AUD.start(); c.el.querySelector("svg")!.outerHTML = horseSVG(horseRosa); AUD.chime(3); buzz(15); abrirCarta("🐴", "El caballito de mar", pick(DATOS.caballito)); corazon(c.x, c.y); }
});

/* ---------- hora del día ---------- */
const modos = ["auto", "dia", "atardecer", "noche"], iconos: { [k: string]: string } = { auto: "⟳", dia: "☀️", atardecer: "🌇", noche: "🌙" };
let modo = store.get("pecera-modo") || "auto";
function temaAuto(): string { const h = new Date().getHours(); return h >= 6 && h < 17 ? "dia" : h >= 17 && h < 19 ? "atardecer" : "noche"; }
function aplicarTema(): void {
  const t = modo === "auto" ? temaAuto() : modo; tank.dataset.tema = t; estado.noche = t === "noche"; AUD.setNight(estado.noche);
  $("themeBtn").textContent = iconos[modo]; 
}
$("themeBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); modo = modos[(modos.indexOf(modo) + 1) % modos.length]; store.set("pecera-modo", modo); aplicarTema(); avisar(modo === "auto" ? "Según la hora real" : "Momento: " + (modo === "dia" ? "día" : modo)); AUD.chime(2); };
$("foodBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); soltarComida(); avisar("¡A comer! 🍤", 1800); };
$("soundBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); AUD.setMute(!AUD.isMute()); $("soundBtn").textContent = AUD.isMute() ? "✕" : "♪"; };

/* ---------- gestos sobre el vidrio ---------- */
let down: { x: number; y: number; t: number; moved: boolean; timer: number } | null = null;
function pos(e: PointerEvent): { x: number; y: number } { const r = tank.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; }
tank.addEventListener("pointerdown", e => {
  AUD.start(); const t = e.target as HTMLElement;
  if (t.closest(".btn, .card, .count, .prop, .botella, .cr.turtle, .cr.horse")) return;
  const p = pos(e); down = { x: p.x, y: p.y, t: performance.now(), moved: false, timer: 0 };
  down.timer = window.setTimeout(() => { if (down && !down.moved) { llamar(down.x, down.y); down.timer = -1; } }, 550);
});
tank.addEventListener("pointermove", e => {
  const p = pos(e); const dx = p.x - ptr.x, dy = p.y - ptr.y; ptr.x = p.x; ptr.y = p.y; px = p.x / W - .5; py = p.y / H - .5;
  if (down && (Math.hypot(p.x - down.x, p.y - down.y) > 10)) { down.moved = true; clearTimeout(down.timer); estado.corriente.x = clamp(estado.corriente.x + dx * .02, -3, 3); estado.corriente.y = clamp(estado.corriente.y + dy * .02, -3, 3); }
});
function soltar(e: PointerEvent): void {
  if (!down) return; const d = down; down = null; clearTimeout(d.timer);
  if (!d.moved && d.timer !== -1 && performance.now() - d.t < 500) toqueVidrio(d.x, d.y);
}
tank.addEventListener("pointerup", soltar); tank.addEventListener("pointercancel", () => { if (down) { clearTimeout(down.timer); down = null; } });
function toqueVidrio(x: number, y: number): void {
  const rp = document.createElement("i"); rp.className = "ripple"; rp.style.left = x + "px"; rp.style.top = y + "px"; tank.appendChild(rp); setTimeout(() => rp.remove(), 950);
  AUD.toc(); buzz(12); PS.burst(x, y, 6, false); AMOR.corazon(x, y, 2); asustar(x, y, W * .5); $("hint").style.opacity = "0";
}
function llamar(x: number, y: number): void {
  let best: Cr | null = null, bd = 1e9; for (const c of crs) if (c.kind === "turtle" && !c.held) { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = c; } }
  if (!best) return; best.call = { x, y, t: 5 }; AUD.tone(440, .5, .05, "sine", 660); buzz(30); avisar("¡Ven, tortuguita! 🐢", 1800); corazon(x, y); PS.burst(x, y, 5, true);
}

/* ---------- profundidad (parallax) y sacudida ---------- */
let px = 0, py = 0, cx = 0, cy = 0;
addEventListener("deviceorientation", e => { if (e.gamma == null) return; px = clamp(e.gamma / 40, -.5, .5); py = clamp((e.beta! - 45) / 60, -.5, .5); });
let sacudio = 0;
addEventListener("devicemotion", e => { const a = e.accelerationIncludingGravity; if (!a) return; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); if (m > 26 && performance.now() - sacudio > 2500) { sacudio = performance.now(); asustarTodo(); PS.burst(W / 2, H * .6, 20, true); avisar("¡Terremoto! 🌊", 2000); AUD.toc(); } });
function parallax(): void {
  cx += (px - cx) * .06; cy += (py - cy) * .06; estado.cam.x = cx; estado.cam.y = cy;
  backEl.style.transform = `translate(${cx * -10}px,${cy * -8}px)`; midEl.style.transform = `translate(${cx * -18}px,${cy * -12}px)`;
  floorEl.style.transform = `translate(${cx * -24}px,${cy * -14}px)`; frontEl.style.transform = `translate(${cx * -34}px,${cy * -18}px)`;
  estado.corriente.x *= .97; estado.corriente.y *= .97; tank.style.setProperty("--cur", (1 + Math.min(2, Math.hypot(estado.corriente.x, estado.corriente.y))).toFixed(2));
}
document.addEventListener("keydown", e => { if (e.key === "Escape") { cerrarCarta();  } });
