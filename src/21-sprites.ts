/* ===== Animales 3D (imágenes WebP con transparencia) y su animación ===== */
let spritesPend = 0;
function sprite(c: Cr, nombre: string, hue = 0): Cr {
  spritesPend++;
  const im = new Image(); im.alt = ""; im.draggable = false; im.decoding = "async";
  im.onerror = () => { spritesPend--; };
  im.onload = () => { spritesPend--; c.ratio = im.naturalHeight / im.naturalWidth; c.el.innerHTML = ""; c.el.appendChild(im); c.spr = im; if (hue) im.style.setProperty("--hue", hue + "deg"); fitAll(); };
  im.src = "img/" + nombre + ".webp"; return c;
}
/* animación del cuerpo 3D: aleteo, ondulación y pulso según el animal */
function animSpr(c: Cr): void {
  const im = c.spr; if (!im) return;
  const sp = Math.hypot(c.vx, c.vy), a = Math.sin(T * (c.kind === "fish" ? 7 + sp * .06 : c.kind === "jelly" ? 2.4 : 2.1) + c.ph);
  let tf = "";
  if (c.kind === "turtle") tf = `skewX(${(a * 5).toFixed(2)}deg) scaleY(${(1 + a * .05).toFixed(3)}) rotate(${(Math.sin(T * 1.05 + c.ph) * 2.5).toFixed(2)}deg)`;
  else if (c.kind === "fish") tf = `skewX(${(a * 7).toFixed(2)}deg) scaleX(${(1 + a * .035).toFixed(3)})`;
  else if (c.kind === "jelly") { im.style.transformOrigin = "50% 15%"; tf = `scale(${(1 - a * .07).toFixed(3)},${(1 + a * .13).toFixed(3)})`; }
  else if (c.kind === "manta") tf = `scaleY(${(1 + a * .11).toFixed(3)}) skewY(${(a * 3).toFixed(2)}deg)`;
  else if (c.kind === "puffer") tf = `scale(${(1 + a * .04).toFixed(3)}) rotate(${(a * 2).toFixed(2)}deg)`;
  else tf = `rotate(${(a * 4).toFixed(2)}deg)`;
  im.style.transform = tf;
}
