/* ===== Arranque ===== */
function medir(): void { W = tank.clientWidth; H = tank.clientHeight; }
function iniciar(): void {
  medir(); $("days").textContent = `día ${dias} junto a ti ♡`;
  buildScenery(); crearProps(); crearCriaturas(); marcador(); aplicarTema();
  iniciarMar3D(); iniciarCausticas(); PS.iniciar(); iniciarAmor(); terminarCarga();
  addEventListener("resize", () => { medir(); fitAll(); PS.resize(); });
  let last = performance.now();
  const bucle = (now: number) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
    actualizarCriaturas(dt); actualizarProps(dt); parallax(); requestAnimationFrame(bucle);
  };
  requestAnimationFrame(bucle);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
iniciar();
