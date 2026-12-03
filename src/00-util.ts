/* ===== Utilidades compartidas (TypeScript) ===== */
declare const DATOS: any;
declare const p5: any;

const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
const rnd = (a: number, b: number): number => a + Math.random() * (b - a);
const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const R = (a: number, b: number): string => rnd(a, b).toFixed(1);

const tank = $("tank"), backEl = $("back"), midEl = $("mid"), floorEl = $("floor"), frontEl = $("front");
let W = 360, H = 640, T = 0;
const NS = "http://www.w3.org/2000/svg";

const store = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k: string, v: string): void { try { localStorage.setItem(k, v); } catch (e) {} }
};
const buzz = (n = 12): void => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

const inicio = new Date(DATOS.inicio + "T00:00:00-05:00").getTime();
const dias = Math.max(1, Math.floor((Date.now() - inicio) / 864e5) + 1);
const sub = (s: string): string => s.replace(/\{dias\}/g, String(dias)).replace(/\{nombre\}/g, DATOS.nombre);

/* estado compartido entre módulos */
const estado = {
  noche: false,
  corriente: { x: 0, y: 0 },
  cam: { x: 0, y: 0 },
  mute: false
};
