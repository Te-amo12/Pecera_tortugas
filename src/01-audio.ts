/* ===== Audio (Web Audio): ambiente submarino + sonidos suaves ===== */
const AUD = (() => {
  let ac: AudioContext | null = null, master: GainNode, amb: GainNode, started = false, muted = false;
  let pista = 0, nivel = .5, cajaT = 0, nota = 0, pEl: HTMLAudioElement | null = null;
  const pistas = (): string[] => ["Mar suave", "Caja de música ♡", ...(DATOS.musicas || []).map((m: any) => m.n)];
  const melodia = [523, 587, 659, 784, 659, 587, 523, 392, 440, 523, 587, 659, 587, 523, 440, 392];
  function ctx(): AudioContext | null {
    try { ac = ac || new (window.AudioContext || (window as any).webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) {}
    return ac;
  }
  function tone(f: number, d = 0.9, v = 0.06, type: OscillatorType = "sine", glide = 0, delay = 0): void {
    if (muted || !started) return; const a = ctx(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  const api = {
    start(): void {
      if (started) return; const a = ctx(); if (!a) return; started = true;
      master = a.createGain(); master.gain.value = muted ? 0 : 1; master.connect(a.destination);
      const len = a.sampleRate * 4, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520;
      amb = a.createGain(); amb.gain.value = 0.5;
      const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 0.12; lg.gain.value = 180; lfo.connect(lg).connect(lp.frequency); lfo.start();
      src.connect(lp).connect(amb).connect(master); src.start();
      [130.81, 164.81, 196, 261.63].forEach((f, i) => {
        const o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.value = 0.024;
        const l = a.createOscillator(), lgn = a.createGain(); l.frequency.value = 0.07 + i * 0.03; lgn.gain.value = 0.008; l.connect(lgn).connect(g.gain); l.start();
        o.connect(g).connect(amb); o.start();
      });
      setInterval(() => { if (!muted && Math.random() < 0.5) api.bloop(0.02); }, 2800);
    },
    tone,
    bloop(v = 0.04): void { tone(rnd(500, 800), 0.25, v, "sine", rnd(900, 1300)); },
    toc(): void { tone(180, 0.18, 0.12, "sine", 70); tone(90, 0.25, 0.1, "triangle", 50); },
    chime(i = 0): void { tone([523, 587, 659, 784, 880, 988][i % 6], 1.1, 0.06); },
    arpeggio(): void { [523, 659, 784, 1047].forEach((f, i) => tone(f, 1.4, 0.06, "sine", 0, i * 0.18)); },
    setMute(m: boolean): void { muted = m; estado.mute = m; if (master) master.gain.value = m ? 0 : 1; if (pEl) pEl.muted = m; },
    isMute(): boolean { return muted; },
    setNight(n: boolean): void { nivel = n ? 0.85 : 0.5; if (amb && pista === 0) amb.gain.value = nivel; },
    /* cambia entre: mar generado, caja de música y las pistas de datos.musicas (archivos en audio/) */
    siguientePista(): string {
      api.start(); const lista = pistas(); pista = (pista + 1) % lista.length;
      if (pEl) { pEl.pause(); pEl = null; } clearInterval(cajaT);
      if (amb) amb.gain.value = pista === 0 ? nivel : 0;
      if (pista === 1) cajaT = window.setInterval(() => { tone(melodia[nota++ % 16], 1.8, .05, "triangle"); if (nota % 8 === 1) tone(131, 3.2, .035); }, 720);
      if (pista >= 2) { pEl = new Audio(DATOS.musicas[pista - 2].src); pEl.loop = true; pEl.volume = .55; pEl.muted = muted; pEl.play().catch(() => {}); }
      return lista[pista];
    },
    wake(): void { ctx(); }
  };
  return api;
})();
