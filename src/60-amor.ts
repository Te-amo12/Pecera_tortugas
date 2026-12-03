/* ===== Amor: corazones, botella con mensajes, botón ♡ y pantalla de carga ===== */
const AMOR = {
  corazon(x: number, y: number, k = 1): void {
    for (let i = 0; i < k && tank.getElementsByClassName("heart").length < 36; i++) {
      const h = document.createElement("span"); h.className = "heart"; h.textContent = pick(["♡", "♥", "💗", "💕"]);
      h.style.cssText = `left:${(x + rnd(-14, 14)).toFixed(0)}px;top:${y.toFixed(0)}px;font-size:${rnd(12, 24).toFixed(0)}px;--dx:${rnd(-30, 30).toFixed(0)}px;animation-delay:${(i * .09).toFixed(2)}s`;
      h.addEventListener("animationend", () => h.remove()); tank.appendChild(h);
    }
  },
  frase(): string { return pick(DATOS.amor || ["Te quiero mucho."]); }
};

function crearBotella(): void {
  const el = document.createElement("div"); el.className = "botella"; el.setAttribute("role", "button"); el.setAttribute("aria-label", "Botella con un mensaje");
  el.innerHTML = `<svg viewBox="0 0 60 40"><g transform="rotate(-18 30 20)"><rect x="8" y="12" width="36" height="16" rx="7" fill="#bfeee6" fill-opacity=".75" stroke="#fff" stroke-opacity=".8"/><rect x="40" y="15" width="12" height="10" rx="3" fill="#bfeee6" fill-opacity=".75" stroke="#fff" stroke-opacity=".8"/><rect x="50" y="16" width="6" height="8" rx="2" fill="#c68a4a"/><rect x="14" y="16" width="22" height="8" rx="2" fill="#fff7dd"/><path d="M17 20h16" stroke="#e06a8a" stroke-width="1.6"/></g></svg>`;
  el.addEventListener("pointerdown", e => e.stopPropagation());
  el.addEventListener("click", e => {
    e.stopPropagation(); AUD.start(); AUD.chime(2); buzz(15); el.style.display = "none";
    abrirCarta("💌", "Mensaje en una botella", AMOR.frase(), () => { AMOR.corazon(W / 2, H * .6, 6); }, "Guardar en el corazón");
    setTimeout(() => { el.style.display = ""; el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }, 30000);
  });
  tank.appendChild(el);
}

function iniciarAmor(): void {
  crearBotella();
  $("loveBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); AUD.arpeggio(); buzz(20); AMOR.corazon(W / 2, H * .82, 8); avisar("♡ " + AMOR.frase(), 4200); };
  $("musicBtn").onclick = (e) => { e.stopPropagation(); AUD.start(); if (AUD.isMute()) { AUD.setMute(false); $("soundBtn").textContent = "♪"; } avisar("🎵 " + AUD.siguientePista(), 2400); };
  /* de vez en cuando una tortuga suelta un corazón */
  setInterval(() => {
    if (document.hidden) return; const t = crs.filter(c => c.kind === "turtle");
    if (t.length) { const c = pick(t); AMOR.corazon(c.x, c.y - 10, 1); }
  }, 5200);
}

/* pantalla de carga: espera a las imágenes 3D y muestra un primer mensaje */
function terminarCarga(): void {
  const t0 = performance.now(), c = $("carga");
  const revisar = () => {
    const t = performance.now() - t0;
    if ((spritesPend === 0 && t > 900) || t > 4500) { c.classList.add("fuera"); setTimeout(() => c.remove(), 900); setTimeout(() => avisar("♡ " + AMOR.frase(), 4200), 1200); }
    else setTimeout(revisar, 100);
  };
  revisar();
}
