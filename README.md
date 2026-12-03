# La pecera de Jenifer ♡ (día 8)

Mar interactivo hecho solo con tecnologías que GitHub Pages sí ejecuta.

## Qué usa cada cosa
| Tecnología | Dónde | Para qué |
|---|---|---|
| HTML | `index.html` | Estructura de la pecera y las tarjetas |
| CSS | `css/style.css` | Colores, animaciones, horas del día, tarjetas |
| TypeScript | `src/*.ts` → `js/app.js` | Toda la lógica (criaturas, boids, gestos, amor) |
| JavaScript | `js/app.js`, `js/datos.js` | Lo que realmente corre en el navegador |
| WebGL (shader GLSL) | `src/11-mar3d.ts`, `src/10-escena.ts` | Mar 3D (rocas, arena, algas, luz) y cáusticas |
| Canvas 2D | `src/40-particulas.ts` | Burbujas, nieve marina y plancton (sin librerías) |
| Web Audio | `src/01-audio.ts` | Sonido de mar generado, sin archivos de audio |
| Imágenes WebP | `img/*.webp`, `src/21-sprites.ts` | Animales 3D animados por código |
| SVG | `10-escena.ts`, `20-criaturas.ts`, `30-props.ts` | Primer plano, props y respaldo si falla WebGL |
| PWA | `manifest.webmanifest`, `sw.js` | Se instala en el celular y funciona sin internet |
| Python | `herramientas/*.py` | Herramientas tuyas (no corren en la página) |

La página no usa librerías externas: todo corre solo con lo que trae el navegador.

## Cambiar las frases
1. Edita `datos/frases.json` (tortugas, cofre, pulpo, final...).
2. `python3 herramientas/build_data.py`

## Cambiar el código
1. `npm install` (una vez)
2. Edita `src/*.ts`
3. `npx tsc -p .`  (o `npm run vigilar` para que compile solo)

## Probar y subir
```
python3 herramientas/servir.py      # abre http://localhost:8000
python3 herramientas/verificar.py   # revisa que todo esté listo
```
Sube **toda la carpeta** (sin `node_modules`) a tu repo y activa GitHub Pages.

## Animales 3D
Están en `img/` (WebP transparente, mirando a la derecha). Para regenerarlos desde las capturas
originales (`herramientas/originales/`): `python3 herramientas/recortar_sprites.py` (pillow, numpy, scipy).
Si cambias o agregas un animal, añade su archivo a la lista de `sw.js` y sube la versión (`pecera-vN`).

## Estructura
```
src/00-util 01-audio   base y sonido
src/10-escena          primer plano SVG + cáusticas
src/11-mar3d           fondo 3D (shader)
src/20-criaturas       movimiento y comportamiento
src/21-sprites         imágenes 3D y su animación
src/30-props 40-particulas 50-interfaz
src/60-amor            corazones, botella con mensajes, carga
src/99-main
```

## Cambiar la música
El botón 🎵 cambia entre: **Mar suave** (sonido generado), **Caja de música ♡** (melodía generada) y tus canciones.
Para agregar las tuyas: copia los mp3 a `audio/`, agrégalos en `datos/frases.json`:
```
"musicas": [ { "n": "Nuestra canción", "src": "audio/nuestra.mp3" } ]
```
y ejecuta `python3 herramientas/build_data.py`. El botón ♪ silencia todo.

## Frases de amor
Edita la lista `"amor"` en `datos/frases.json` (salen en la botella, el botón ♡ y al abrir la página) y vuelve a ejecutar `build_data.py`.

## Cómo se juega
- Toca una tortuga: se acerca y te cuenta un recuerdo (6 en total).
- Mantén presionado en el agua: llamas a la tortuga más cercana.
- Arrastra el dedo: creas una corriente (burbujas y algas se mueven).
- Toca el vidrio: "toc" y los peces se asustan. En el celular, sacúdelo.
- Toca la almeja (espera que abra), el cofre, el pulpo, el caballito y las estrellas de mar.
- 🍤 da de comer, ⟳ cambia día/atardecer/noche (automático según la hora), ♡ envía amor (corazones y una frase), 🎵 cambia la música, ♪ silencia. Toca la botella que flota para leer su mensaje.
