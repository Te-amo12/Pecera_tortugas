/* ===== Partículas (Canvas 2D, sin librerías): burbujas, nieve marina y plancton ===== */
const PS = (() => {
  let bubbles: any[] = [], snow: any[] = [], plank: any[] = [], cv: HTMLCanvasElement, g: CanvasRenderingContext2D;
  const nz = (a: number, b: number): number => Math.sin(a * 12.9898 + b * 1.7) * .45 + Math.sin(a * 5.3 - b * 2.1) * .25; /* ruido suave */
  const TAU = Math.PI * 2;
  function burst(x: number, y: number, n: number, big: boolean): void {
    for (let i = 0; i < n && bubbles.length < 70; i++) bubbles.push({ x: x + rnd(-12, 12), y: y + rnd(-8, 8), r: big ? rnd(4, 11) : rnd(1.5, 5), v: rnd(30, 80), ph: rnd(0, 100), a: rnd(.35, .85) });
  }
  function ajustar(): void { const d = Math.min(1.5, devicePixelRatio || 1); cv.width = Math.max(2, W * d); cv.height = Math.max(2, H * d); g.setTransform(d, 0, 0, d, 0, 0); }
  function iniciar(): void {
    cv = document.createElement("canvas"); cv.style.cssText = "width:100%;height:100%;display:block"; $("p5box").appendChild(cv);
    g = cv.getContext("2d")!; ajustar();
    for (let i = 0; i < 55; i++) snow.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(.6, 1.9), v: rnd(4, 12), ph: rnd(0, 100) });
    let last = performance.now();
    const f = (now: number) => {
      requestAnimationFrame(f);
      const dt = Math.min(.05, (now - last) / 1000); last = now; g.clearRect(0, 0, W, H);
      const cx = estado.corriente.x, cy = estado.corriente.y;
      if (bubbles.length < 46 && Math.random() < .35) burst(Math.random() < .5 ? W * .12 : W * .86, H * .96, 1, Math.random() < .2);
      g.fillStyle = `rgba(255,255,255,${estado.noche ? .24 : .43})`; g.beginPath();
      for (const p of snow) {
        p.y += (p.v + cy * 30) * dt; p.x += nz(p.ph, T * .2) * 18 * dt + cx * 30 * dt;
        if (p.y > H) { p.y = -4; p.x = rnd(0, W); } if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        g.moveTo(p.x + p.r, p.y); g.arc(p.x, p.y, p.r, 0, TAU);
      }
      g.fill();
      if (estado.noche) {
        if (plank.length < 40 && Math.random() < .3) plank.push({ x: rnd(0, W), y: rnd(H * .1, H * .85), r: rnd(1, 2.4), life: rnd(2, 4), t: 0, ph: rnd(0, 100) });
        for (const p of plank) {
          p.t += dt; p.x += nz(p.ph, T * .3) * 20 * dt; p.y -= 4 * dt; const a = Math.sin(Math.min(1, p.t / p.life) * Math.PI);
          g.fillStyle = `rgba(127,230,255,${(a * .16).toFixed(3)})`; g.beginPath(); g.arc(p.x, p.y, p.r * 4, 0, TAU); g.fill();
          g.fillStyle = `rgba(190,245,255,${(a * .9).toFixed(3)})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill();
        }
        plank = plank.filter(p => p.t < p.life);
      } else plank = [];
      g.lineWidth = 1.4;
      for (const b of bubbles) {
        b.y -= (b.v + cy * 20) * dt; b.x += nz(b.ph, T * .5) * 60 * dt + cx * 50 * dt;
        g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fillStyle = `rgba(255,255,255,${(b.a * .27).toFixed(3)})`; g.strokeStyle = `rgba(255,255,255,${b.a.toFixed(2)})`; g.fill(); g.stroke();
        g.fillStyle = `rgba(255,255,255,${b.a.toFixed(2)})`; g.beginPath(); g.arc(b.x - b.r * .35, b.y - b.r * .35, Math.max(.6, b.r * .22), 0, TAU); g.fill();
      }
      bubbles = bubbles.filter(b => b.y > -12);
    };
    requestAnimationFrame(f);
  }
  return { burst, iniciar, resize(): void { if (cv) ajustar(); } };
})();
