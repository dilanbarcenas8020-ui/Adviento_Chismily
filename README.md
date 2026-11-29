# 🐧 Adviento Chismily

Calendario de adviento con temática de pingüinos. Tiene 24 casillas (del 1 al 24 de diciembre) y cada una se desbloquea a medianoche de su día. Las casillas futuras no se pueden abrir: tiemblan y avisan cuántos días faltan.

## ✏️ Cómo agregar el contenido

Todo se edita en **`js/contenido.js`**. Cada día tiene:

| Campo | Qué es | Ejemplo |
|---|---|---|
| `titulo` | Título de la carta | `"Nuestra primera cita"` |
| `carta` | El texto. Una línea vacía empieza otro párrafo | `` `Hola mi amor...` `` |
| `foto` | Imagen dentro de `fotos/` (una o varias) | `"fotos/dia01.jpg"` o `["fotos/a.jpg", "fotos/b.jpg"]` |
| `pieDeFoto` | Texto debajo de la foto | `"Aquí éramos bebés"` |
| `audio` | Mensaje de voz dentro de `audios/` | `"audios/dia01.mp3"` |

Para subir fotos y audios desde el celular: entra a la carpeta `fotos/` o `audios/` en GitHub y toca **Add file → Upload files**.

**Audios:** usa **.mp3** o **.m4a** (funcionan en iPhone y Android). Las notas de voz de WhatsApp vienen en `.opus` y pueden no sonar en iPhone, así que hay que convertirlas primero.

**Fotos:** usa `.jpg` y procura que no pesen más de 1–2 MB para que carguen rápido.

## 🔒 Cómo evita las trampas

- Usa la hora del servidor de GitHub, no la del celular, así que cambiar la fecha del teléfono no sirve.
- Cada casilla se abre a las 00:00 en la zona horaria de quien la ve.
- Las casillas que ya abrió se guardan en su navegador.

## 🌐 Publicarlo

Se publica gratis con GitHub Pages: **Settings → Pages → Build and deployment → Deploy from a branch**, eliges la rama y la carpeta `/ (root)`. El link queda así:

`https://dilanbarcenas8020-ui.github.io/Adviento_Chismily/`

## 🧪 Probar otra fecha (solo en tu computadora)

Si lo abres con un servidor local, puedes simular un día así: `http://localhost:8000/?fecha=2026-12-10`. En el link publicado esto no tiene efecto.
