(function () {
  "use strict";

  const C = window.CALENDARIO || { dias: [] };
  const AÑO = C.año || new Date().getFullYear();
  const TOTAL = 24;
  const CLAVE = "adviento-chismily-abiertos-" + AÑO;

  // Orden revuelto de las casillas, como en un calendario de verdad
  const ORDEN = [7, 15, 2, 20, 11, 4, 18, 1, 23, 9, 13, 6, 22, 3, 17, 10, 24, 5, 14, 19, 8, 12, 21, 16];

  const DATOS = [
    "Los pingüinos papúa le regalan piedritas a su pareja para construir el nido. Es su forma de decir «te quiero».",
    "Muchos pingüinos vuelven con la misma pareja temporada tras temporada.",
    "Un pingüino puede reconocer la voz de su pareja entre miles de pingüinos gritando a la vez.",
    "El pingüino emperador es el más grande de todos: puede medir más de un metro de alto.",
    "El pingüino más pequeño es el pingüino azul: mide apenas unos 30 cm.",
    "Casi todos los pingüinos viven en el hemisferio sur. Solo el de Galápagos llega un poquito al norte del ecuador.",
    "Su traje blanco y negro es camuflaje: desde arriba se confunden con el mar oscuro y desde abajo con la luz.",
    "Pueden beber agua salada: tienen una glándula especial que les quita la sal.",
    "El papá pingüino emperador cuida el huevo sobre sus patas durante unos dos meses, casi sin comer.",
    "Cuando hace muchísimo frío, los pingüinos se juntan en un gran abrazo grupal para darse calor.",
    "El pingüino papúa es el ave buceadora más rápida: nada a unos 36 km/h.",
    "A un grupo de pingüinos flotando en el agua se le llama «balsa».",
    "Para ir más rápido sobre el hielo, se acuestan y se deslizan de panza como en un tobogán.",
    "Una vez al año cambian todas sus plumas al mismo tiempo, y mientras tanto no pueden meterse al mar.",
    "Tienen las plumas más apretadas que casi cualquier otra ave, como un abrigo impermeable.",
    "Existen alrededor de 18 especies de pingüinos en el mundo.",
    "No pueden volar por el aire, pero «vuelan» bajo el agua usando sus aletas.",
    "El pingüino rey no hace nido: lleva su huevo sobre las patas, tapado con un pliegue de piel calientito.",
    "Los polluelos de pingüino emperador nacen cubiertos de un plumón gris suavecito.",
    "El 25 de abril es el Día Mundial del Pingüino.",
    "Los pingüinos de Magallanes suelen volver al mismo nido cada año.",
    "Los pingüinos barbijo duermen miles de microsiestas de pocos segundos al día.",
    "Un pingüino emperador puede aguantar la respiración más de 20 minutos.",
    "Los pingüinos emperador pueden bucear a más de 500 metros de profundidad."
  ];

  const $ = (s) => document.querySelector(s);

  // ---------------- Fecha y hora ----------------
  // Se usa la hora del servidor (no la del celular) para que no se pueda
  // hacer trampa cambiando la fecha del teléfono.
  const esLocal = ["localhost", "127.0.0.1", ""].includes(location.hostname);
  let desfase = 0;
  let fechaPrueba = null;
  if (esLocal) {
    const f = new URLSearchParams(location.search).get("fecha");
    if (/^\d{4}-\d{2}-\d{2}$/.test(f || "")) fechaPrueba = f;
  }

  // Vista previa solo para Piru: ?vista=piru2026 abre todas las casillas
  const vistaPrevia = new URLSearchParams(location.search).get("vista") === "piru2026";

  const zona = (() => {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined; }
    catch (e) { return undefined; }
  })();

  async function sincronizarHora() {
    if (esLocal) return;
    try {
      const r = await fetch(location.pathname + "?hora=" + Date.now(), { method: "HEAD", cache: "no-store" });
      const t = Date.parse(r.headers.get("date") || "");
      if (!isNaN(t)) desfase = t - Date.now();
    } catch (e) { /* sin internet: se usa la hora del celular */ }
  }

  function hoy() {
    if (fechaPrueba) {
      const [y, m, d] = fechaPrueba.split("-").map(Number);
      return { y, m, d };
    }
    const p = {};
    let partes;
    try {
      partes = new Intl.DateTimeFormat("en-US", { timeZone: zona, year: "numeric", month: "numeric", day: "numeric" })
        .formatToParts(new Date(Date.now() + desfase));
    } catch (e) {
      partes = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "numeric", day: "numeric" })
        .formatToParts(new Date(Date.now() + desfase));
    }
    partes.forEach((x) => { p[x.type] = x.value; });
    return { y: +p.year, m: +p.month, d: +p.day };
  }

  function disponibles(h) {
    if (vistaPrevia) return TOTAL;
    if (h.y < AÑO || (h.y === AÑO && h.m < 12)) return 0;
    if (h.y > AÑO) return TOTAL;
    return Math.min(h.d, TOTAL);
  }

  // Día en que se abre cada casilla (por defecto, su mismo número)
  function apertura(n) {
    const a = (C.dias[n - 1] || {}).abreDia;
    return a ? Math.max(n, Math.min(TOTAL, a)) : n;
  }
  function cerrada(n) { return apertura(n) > disp; }

  // Casillas que se abren todas juntas el último día: van encadenadas
  function encadenada(n) {
    if (apertura(n) !== TOTAL) return false;
    let juntas = 0;
    for (let k = 1; k <= TOTAL; k++) if (apertura(k) === TOTAL) juntas++;
    return juntas > 1;
  }

  function diasFaltan(h, n) {
    return Math.round((Date.UTC(AÑO, 11, n) - Date.UTC(h.y, h.m - 1, h.d)) / 86400000);
  }

  // ---------------- Casillas abiertas ----------------
  function leerAbiertos() {
    try { return new Set(JSON.parse(localStorage.getItem(CLAVE) || "[]")); }
    catch (e) { return new Set(); }
  }
  function guardarAbiertos() {
    if (vistaPrevia) return;
    try { localStorage.setItem(CLAVE, JSON.stringify([...abiertos])); } catch (e) { /* nada */ }
  }
  const abiertos = vistaPrevia ? new Set() : leerAbiertos();

  const CLAVE_CADENAS = "adviento-chismily-cadenas-" + AÑO;
  const cadenasRotas = (() => {
    if (vistaPrevia) return new Set();
    try { return new Set(JSON.parse(localStorage.getItem(CLAVE_CADENAS) || "[]")); }
    catch (e) { return new Set(); }
  })();
  function guardarCadenas() {
    if (vistaPrevia) return;
    try { localStorage.setItem(CLAVE_CADENAS, JSON.stringify([...cadenasRotas])); } catch (e) { /* nada */ }
  }

  // ---------------- Pintar calendario ----------------
  let disp = 0;
  let hoyActual = hoy();

  function svgUso(id, clase) {
    return `<svg class="${clase}" aria-hidden="true"><use href="#${id}"/></svg>`;
  }

  // Dibujo de las cadenas en X con su candado
  const SVG_CADENAS = (() => {
    const eslabones = (signo) => {
      let s = "";
      for (let k = 0; k < 8; k++) {
        const x = signo * (5 + 9 * k) - 6.5;
        if (k % 2 === 0) {
          s += `<rect class="e-borde" x="${x}" y="-4.2" width="13" height="8.4" rx="4.2"/>` +
               `<rect class="e-plano" x="${x}" y="-4.2" width="13" height="8.4" rx="4.2"/>`;
        } else {
          s += `<rect class="e-canto" x="${x}" y="-1.4" width="13" height="2.8" rx="1.4"/>`;
        }
      }
      return s;
    };
    const mitad = (ang, signo, origen, dx, dy, giro) =>
      `<g class="mitad" style="transform-origin:${origen};--dx:${dx}px;--dy:${dy}px;--giro:${giro}deg">` +
      `<g transform="translate(50 50) rotate(${ang})">${eslabones(signo)}</g></g>`;
    return `<svg class="cadenas" viewBox="0 0 100 100" aria-hidden="true">` +
      mitad(45, -1, "25px 25px", -14, -10, -30) + mitad(45, 1, "75px 75px", 14, 6, 35) +
      mitad(-45, -1, "25px 75px", -14, 6, 30) + mitad(-45, 1, "75px 25px", 14, -10, -35) +
      `<circle class="chispazo" cx="50" cy="50" r="7"/>` +
      `<g class="candado-cadena">` +
      `<path class="arco" d="M43.5 50 V43 a6.5 6.5 0 0 1 13 0 V50"/>` +
      `<rect class="cuerpo" x="38" y="48" width="24" height="19" rx="4"/>` +
      `<circle class="ojo" cx="50" cy="55.5" r="2.3"/><rect class="ojo" x="49" y="56.5" width="2" height="5" rx="1"/>` +
      `</g></svg>`;
  })();

  let sincronizado = esLocal;
  const rompiendo = {};
  let obsCadenas = null;

  function vigilarCadenas(botones) {
    if (obsCadenas) { obsCadenas.disconnect(); obsCadenas = null; }
    if (!botones.length || !sincronizado) return;
    if (movimientoReducido) {
      botones.forEach((b) => cadenasRotas.add(+b.dataset.dia));
      guardarCadenas();
      pintar();
      return;
    }
    if (!("IntersectionObserver" in window)) {
      botones.forEach((b) => romperCadenas(+b.dataset.dia, b));
      return;
    }
    obsCadenas = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.intersectionRatio < 0.6) return;
        obsCadenas.unobserve(en.target);
        romperCadenas(+en.target.dataset.dia, en.target);
      });
    }, { threshold: [0.6] });
    botones.forEach((b) => obsCadenas.observe(b));
  }

  function romperCadenas(n, b) {
    if (rompiendo[n] != null || cadenasRotas.has(n)) return;
    const espera = 450;
    rompiendo[n] = performance.now() + espera;
    b.classList.add("rompiendo");
    b.style.setProperty("--r", espera + "ms");
    const casilla = () => document.querySelector(`.casilla[data-dia="${n}"]`);
    setTimeout(() => {
      const x = casilla();
      if (!x || !x.classList.contains("rompiendo")) return;
      const r = x.getBoundingClientRect();
      estallido(r.left + r.width / 2, r.top + r.height / 2,
        { cuantos: 30, fuerza: 0.45, emojis: ["✨", "⭐", "💥", "💗"], confeti: 0.55, anillo: false });
    }, espera + 800);
    setTimeout(() => {
      cadenasRotas.add(n);
      guardarCadenas();
      delete rompiendo[n];
      const x = casilla();
      if (x && x.classList.contains("encadenada")) {
        x.classList.remove("encadenada", "rompiendo");
        const svg = x.querySelector(".cadenas");
        if (svg) svg.remove();
        x.classList.add("liberada");
      }
    }, espera + 1850);
  }

  function pintar() {
    hoyActual = hoy();
    disp = disponibles(hoyActual);
    const esDiciembre = hoyActual.y === AÑO && hoyActual.m === 12;
    const grid = $("#calendario");
    grid.innerHTML = "";
    const porRomper = [];

    ORDEN.forEach((n, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "casilla";
      b.dataset.dia = n;
      b.dataset.tono = i % 4;
      b.style.setProperty("--i", i);

      let estado;
      if (cerrada(n)) estado = "bloqueada";
      else if (abiertos.has(n)) estado = "abierta";
      else if (esDiciembre && apertura(n) === hoyActual.d) estado = "hoy";
      else estado = "nueva";
      b.classList.add(estado);
      if (n === TOTAL) b.classList.add("gran-final");

      let html = `<span class="numero">${n}</span>`;
      if (n === TOTAL) html += `<span class="destello-oro" aria-hidden="true"></span><span class="estrella" aria-hidden="true">⭐</span>`;
      const conCadenas = encadenada(n) && (estado === "bloqueada" || (estado !== "abierta" && !cadenasRotas.has(n)));
      if (conCadenas) {
        b.classList.add("encadenada");
        html += SVG_CADENAS;
        if (estado !== "bloqueada") {
          if (rompiendo[n] != null) {
            b.classList.add("rompiendo");
            b.style.setProperty("--r", Math.round(rompiendo[n] - performance.now()) + "ms");
          } else {
            porRomper.push(b);
          }
        }
      } else if (estado === "bloqueada") {
        html += svgUso("candado", "candado");
      }
      if (estado === "abierta") html += svgUso("pinguino", "mini-pingu");
      b.innerHTML = html;

      const etiquetas = { bloqueada: "bloqueada", abierta: "ya abierta", hoy: "¡se abre hoy!", nueva: "lista para abrir" };
      b.setAttribute("aria-label", `Día ${n}, ${etiquetas[estado]}`);
      b.addEventListener("click", () => tocar(n, b));
      grid.appendChild(b);
    });

    pintarEstado(esDiciembre);
    vigilarCadenas(porRomper);
  }

  function pintarEstado(esDiciembre) {
    const abiertasValidas = [...abiertos].filter((n) => !cerrada(n)).length;
    $("#contador").textContent = `${abiertasValidas} de ${TOTAL}`;
    $("#barra").style.width = (abiertasValidas / TOTAL) * 100 + "%";

    let txt;
    if (vistaPrevia) {
      txt = "👀 Vista previa: todas las casillas abiertas (solo para ti)";
    } else if (disp === 0) {
      const f = diasFaltan(hoyActual, 1);
      txt = f === 1 ? "🎁 ¡Mañana se abre la primera casilla!" : `❄️ Faltan ${f} días para abrir la primera casilla`;
    } else if (esDiciembre && hoyActual.d <= TOTAL) {
      const d = hoyActual.d;
      const deHoy = [];
      for (let k = 1; k <= TOTAL; k++) if (apertura(k) === d) deHoy.push(k);
      const pendientes = deHoy.filter((k) => !abiertos.has(k)).length;
      if (d === TOTAL) {
        txt = pendientes ? (deHoy.length > 1 ? `⛓️💥 ¡Se rompieron las cadenas! Hoy se abren ${deHoy.length} casillas` : "🎄 ¡Último día! Tu casilla 24 te espera") : "🎄 ¡Feliz Nochebuena! Ya abriste todo";
      } else if (!deHoy.length) {
        const manana = [];
        for (let k = 1; k <= TOTAL; k++) if (apertura(k) === d + 1) manana.push(k);
        txt = manana.length > 1 ? `⛓️ Hoy no hay casilla nueva… mañana se rompen las cadenas 👀` : "🐧 Vuelve mañana por tu siguiente sorpresa";
      } else {
        txt = pendientes ? `💌 Hoy es ${d} de diciembre: ¡tienes una sorpresa nueva!` : "🐧 Vuelve mañana por tu siguiente sorpresa";
      }
    } else {
      txt = "🎄 ¡Feliz Navidad! Todas las casillas están abiertas";
    }
    $("#estado").textContent = txt;
  }

  // ---------------- Tocar casilla ----------------
  // Frases con apodos para cuando quiere abrir una casilla antes de tiempo
  const PACIENCIA = [
    "¡Paciencia, mi amor! 🐧",
    "Irala, irala… Chismily queriendo hacer trampa 👀",
    "Ándale, Dayanne, tantita paciencia 🙈",
    "¡Epaa, chirris! Esa todavía no ❄️",
    "¡Ora! ¿Tan rápido, papita? 🥔",
    "Aguanta tantito, pibble 🐶",
    "Error 404: paciencia no encontrada, emibot 🤖",
    "A mi casa, adiós 🚶… mentira, aquí te espero, mi vida 💗",
    "Irala, la emipro queriendo abrir antes 😎",
    "Hasta la GOAT tiene que esperar, emigoat. A wilson 🐐",
    "Ni Curry la mete desde tan lejos, emicurry 🏀",
    "Todavía no está madurita, fresayanne 🍓",
    "Ni corriendo con esas piernas llegas más rápido, piernas 🦵",
    "¡Epaa, Jamal! Quieta ahí 😂",
    "¿Qué? ¿Cómo que no? Pues no, mi amor 😌",
    "A wilson que la vas a abrir… pero no hoy, Chismily 🎁",
    "Ándale, ya mero, mi vida 💗",
    "Mi amor, eso es hacer trampa 🙊",
    "Está bien heladio para que abras esta antes de tiempo, Chismily 🥶",
    "Uy, está heladio aquí con los pingüinos… mejor espérate, mi amor 🥶🐧"
  ];
  let ultimaFrase = -1;
  function fraseAlAzar() {
    let i;
    do { i = Math.floor(Math.random() * PACIENCIA.length); } while (i === ultimaFrase && PACIENCIA.length > 1);
    ultimaFrase = i;
    return PACIENCIA[i];
  }

  function tocar(n, boton) {
    if (cerrada(n)) {
      boton.classList.remove("temblar");
      void boton.offsetWidth;
      boton.classList.add("temblar");
      const f = diasFaltan(hoyActual, apertura(n));
      if (n === TOTAL) {
        aviso(`⭐ Esa es la más especial de todas, mi amor… ${f === 1 ? "Se abre mañana 👀" : `Faltan ${f} días para el gran final 👀`}`);
        return;
      }
      if (encadenada(n)) {
        aviso(`⛓️ Esta está encadenada hasta el gran final, mi amor… ${f === 1 ? "Se abre mañana 👀" : `Faltan ${f} días 👀`}`);
        return;
      }
      aviso(`${fraseAlAzar()} ${f === 1 ? "Esta se abre mañana." : `Faltan ${f} días para esta.`}`);
      return;
    }
    abrir(n);
  }

  let temporizadorAviso;
  function aviso(texto) {
    const t = $("#toast");
    t.textContent = texto;
    t.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => t.classList.remove("visible"), 3400);
  }

  // ---------------- Modal ----------------
  const modal = $("#modal");
  let diaAbierto = null;

  function lista(valor) {
    if (!valor) return [];
    return Array.isArray(valor) ? valor.filter(Boolean) : [valor];
  }

  function armarCarta(n) {
    const d = C.dias[n - 1] || {};
    const carta = $("#carta");
    const final = !!d.granFinal;
    carta.innerHTML = "";
    carta.className = final ? "carta final" : d.especial ? "carta especial" : "carta";

    if (final) carta.appendChild(foquitos());
    if (d.especial || final) {
      carta.insertAdjacentHTML("beforeend",
        svgUso("pinguino", "esquina-pingu izq") + svgUso("pinguino", "esquina-pingu der"));
      if (d.cinta) {
        const cinta = document.createElement("p");
        cinta.className = "cinta";
        cinta.textContent = d.cinta;
        carta.appendChild(cinta);
      }
    }

    const fecha = document.createElement("p");
    fecha.className = "fecha";
    fecha.textContent = `${n} de diciembre`;
    carta.appendChild(fecha);

    const h2 = document.createElement("h2");
    h2.textContent = d.titulo || `Día ${n}`;
    carta.appendChild(h2);

    if (d.insignia) {
      const ins = document.createElement("p");
      ins.className = "insignia";
      ins.textContent = d.insignia;
      carta.appendChild(ins);
    }

    if (d.carta) {
      const texto = document.createElement("div");
      texto.className = d.poema ? "texto poema" : "texto";
      String(d.carta).trim().split(/\n\s*\n/).forEach((parrafo) => {
        const p = document.createElement("p");
        parrafo.split("\n").forEach((linea, i) => {
          if (i) p.appendChild(document.createElement("br"));
          p.appendChild(document.createTextNode(linea.trim()));
        });
        texto.appendChild(p);
      });
      carta.appendChild(texto);
    }

    // Canción (link de YouTube o Spotify)
    if (d.cancion) {
      const url = String(d.cancion);
      let src = null, tipo = null;
      let m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
      if (m) { src = `https://www.youtube.com/embed/${m[1]}?rel=0&playsinline=1`; tipo = "youtube"; }
      m = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?track\/([A-Za-z0-9]+)/);
      if (m) { src = `https://open.spotify.com/embed/track/${m[1]}`; tipo = "spotify"; }
      if (src) {
        const caja = document.createElement("div");
        caja.className = "cancion " + tipo;
        const t = document.createElement("p");
        t.textContent = "🎶 " + (d.tituloCancion || "Dale play");
        const f = document.createElement("iframe");
        f.src = src;
        f.loading = "lazy";
        f.title = d.tituloCancion || "Canción";
        f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
        f.allowFullscreen = true;
        f.referrerPolicy = "strict-origin-when-cross-origin";
        const abrir = document.createElement("a");
        abrir.className = "abrir-cancion";
        abrir.href = url;
        abrir.target = "_blank";
        abrir.rel = "noopener";
        abrir.textContent = tipo === "youtube" ? "▶ Abrir en YouTube" : "▶ Abrir en Spotify";
        caja.append(t, f, abrir);
        carta.appendChild(caja);
      }
    }
    if (d.notaCancion) {
      const nc = document.createElement("div");
      nc.className = "texto nota-cancion";
      String(d.notaCancion).trim().split(/\n\s*\n/).forEach((parrafo) => {
        const p = document.createElement("p");
        p.textContent = parrafo.trim();
        nc.appendChild(p);
      });
      carta.appendChild(nc);
    }

    const pies = lista(d.pieDeFoto);
    lista(d.foto).forEach((src, i) => {
      const fig = document.createElement("figure");
      fig.className = "foto";
      const img = document.createElement("img");
      img.src = src;
      img.alt = pies[i] || `Foto del día ${n}`;
      img.loading = "lazy";
      img.addEventListener("error", () => fig.remove());
      fig.appendChild(img);
      if (pies[i]) {
        const cap = document.createElement("figcaption");
        cap.textContent = pies[i];
        fig.appendChild(cap);
      }
      carta.appendChild(fig);
    });

    lista(d.video).forEach((src, i) => {
      const caja = document.createElement("div");
      caja.className = "video";
      const v = document.createElement("video");
      v.src = src;
      v.controls = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      v.preload = "metadata";
      const portada = lista(d.portadaVideo)[i];
      if (portada) v.poster = portada;
      caja.appendChild(v);
      carta.appendChild(caja);
    });

    lista(d.audio).forEach((src) => {
      const caja = document.createElement("div");
      caja.className = "voz";
      const p = document.createElement("p");
      p.textContent = "🎧 Un mensaje de voz para ti";
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "metadata";
      audio.src = src;
      caja.append(p, audio);
      carta.appendChild(caja);
    });

    if (d.regalo) {
      // Regalos que ella escoge (vale para canjear)
      const notasVale = [
        "Canjéalo cuando quieras, ¿eh? Y sin pena, guapa, que ya sé cómo eres 👀",
        "Me lo cobras cuando quieras sin pedros, mi amor. Sin pena ehhh, que ya sé cómo eres 😏",
        "Tú escoges cuál, papita. Y sin pena ehhh, guapa, que ya te conozco 🙈",
        "Cuando quieras me lo pides, chirris. Y sin pena ehhh, que ya sé cómo eres 😌"
      ];
      // Regalos que yo escogí y ya están listos
      const notasMios = [
        "Este lo escogí yo, así que nada de cambios ni devoluciones, papita 😌 Ya te está esperando.",
        "¿Qué? ¿Cómo que no puedes escogerlo? Pues no, este ya lo escogí yo, Chismily 😏",
        "Irala, ya se ganó su regalito. Lo escogí especialmente para ti, mi amor 💗",
        "Este no lo escoges tú, chirris: ya te lo tengo listito 🐧",
        "A wilson que te va a gustar, lo escogí yo con mucho amor, mi vida 💗",
        "Ándale, ya te ganaste este que escogí yo, emigoat. Ya está preparado 😎"
      ];
      const mio = !!d.escogidoPorMi;
      const grupo = C.dias.map((x, i) => (x && x.regalo && !!x.escogidoPorMi === mio ? i + 1 : 0)).filter(Boolean);
      const idx = Math.max(0, grupo.indexOf(n));
      const notas = mio ? notasMios : notasVale;

      const v = document.createElement("div");
      v.className = mio ? "vale vale-mio" : "vale cupon";
      if (final) v.classList.add("vale-oro");
      const etiqueta = el("p", "vale-etiqueta", d.etiquetaRegalo || (mio ? "🏆 Te ganaste" : "🎟️ Cupón canjeable"));
      v.appendChild(etiqueta);
      if (final) v.insertAdjacentHTML("beforeend", svgUso("pinguino", "vale-penpen"));
      const nombre = document.createElement("p");
      nombre.className = "vale-nombre";
      nombre.textContent = d.regalo;
      v.appendChild(nombre);
      if (d.regaloExtra) v.appendChild(el("p", "vale-extra", d.regaloExtra));
      if (d.selloRegalo) v.appendChild(el("span", "sello-entregado", d.selloRegalo));
      if (d.detalleRegalo) {
        const det = document.createElement("p");
        det.className = "vale-detalle";
        det.textContent = d.detalleRegalo;
        v.appendChild(det);
      }
      const pie = document.createElement("p");
      pie.className = "vale-pie";
      pie.textContent = d.pieRegalo || (mio ? "Ya está listo para ti " : "Válido cuando quieras · No caduca ");
      pie.insertAdjacentHTML("beforeend", svgUso("pinguino", "vale-pingu"));
      v.appendChild(pie);
      if (!mio) {
        const talon = document.createElement("p");
        talon.className = "cupon-talon";
        talon.textContent = "✂️ Para canjearlo, mándame captura de este cupón 📸";
        v.appendChild(talon);
      }
      carta.appendChild(v);

      const nota = document.createElement("p");
      nota.className = "vale-nota";
      nota.textContent = d.notaRegalo || notas[idx % notas.length];
      carta.appendChild(nota);
    }

    if (d.fotoArriba) {
      const ref = carta.querySelector(".texto");
      if (ref) carta.querySelectorAll("figure.foto").forEach((f) => carta.insertBefore(f, ref));
    }

    if (final) {
      carta.appendChild(resumenAdviento());
      if (d.declaracion) carta.appendChild(declaracion(d.declaracion));
      carta.appendChild(teAmoFinal(d));
    }

    if (C.de) {
      const firma = document.createElement("p");
      firma.className = "firma";
      firma.textContent = `Con amor, ${C.de}`;
      if (d.especial || final) {
        const sello = document.createElement("span");
        sello.className = "sello-carta";
        sello.textContent = "♥";
        firma.prepend(sello);
      }
      carta.appendChild(firma);
    }

    const dato = document.createElement("div");
    dato.className = "dato";
    dato.innerHTML = svgUso("pinguino", "");
    const txt = document.createElement("span");
    txt.innerHTML = "<b>Dato pingüino:</b> ";
    txt.appendChild(document.createTextNode(DATOS[n - 1]));
    dato.appendChild(txt);
    carta.appendChild(dato);

    if (final) observarFinal(carta);
  }

  // ---------------- Piezas del gran final ----------------
  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }

  function foquitos() {
    const cont = el("div", "foquitos");
    cont.setAttribute("aria-hidden", "true");
    cont.innerHTML = '<svg viewBox="0 0 100 24" preserveAspectRatio="none"><path d="M0 2 Q50 30 100 2" fill="none" stroke="#2f5d3a" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
    const colores = ["#e64a5f", "#f4c95d", "#4caf7a", "#5aa9e6", "#ffb7c9"];
    const N = 11;
    for (let k = 0; k < N; k++) {
      const x = (k + 0.5) / N;
      const y = (1 - x) * (1 - x) * 2 + 2 * (1 - x) * x * 30 + x * x * 2;
      const b = el("span", "foquito");
      b.style.left = x * 100 + "%";
      b.style.top = y + 1 + "px";
      b.style.setProperty("--c", colores[k % colores.length]);
      b.style.setProperty("--k", k);
      cont.appendChild(b);
    }
    return cont;
  }

  function resumenAdviento() {
    const dias = C.dias.filter(Boolean);
    const contar = (f) => dias.filter(f).length;
    const sumar = (k) => dias.reduce((a, x) => a + lista(x[k]).length, 0);
    const items = [
      [TOTAL, "📅", "casilla", "casillas"],
      [contar((x) => x.regalo), "🎁", "regalito", "regalitos"],
      [contar((x) => x.cancion), "🎶", "canción", "canciones"],
      [sumar("foto"), "📸", "foto", "fotos"],
      [contar((x) => x.especial), "💌", "carta", "cartas"],
      [contar((x) => x.poema), "📝", "poema", "poemas"],
      [sumar("audio"), "🎙️", "audio", "audios"],
      [sumar("video"), "🎬", "video", "videos"]
    ].filter((it) => it[0] > 0);

    const caja = el("section", "resumen");
    caja.appendChild(el("h3", "", "Tu adviento en números"));
    const grid = el("div", "resumen-grid");
    const item = (num, emoji, etiqueta, amor) => {
      const it = el("div", amor ? "resumen-item amor" : "resumen-item");
      const nn = el("span", "resumen-num", String(num));
      if (typeof num === "number") nn.dataset.valor = num;
      it.append(el("span", "resumen-emoji", emoji), nn, el("span", "resumen-label", etiqueta));
      return it;
    };
    items.forEach(([num, emoji, uno, varios]) => grid.appendChild(item(num, emoji, num === 1 ? uno : varios)));
    grid.appendChild(item("∞", "❤️", "te amos", true));
    caja.appendChild(grid);
    return caja;
  }

  function declaracion(dc) {
    const s = el("section", "declaracion");
    s.append(el("h3", "", dc.titulo || "📜 Declaración oficial"), el("p", "decl-sub", dc.subtitulo || "Con validez en todo el Polo Sur 🐧"));
    if (dc.intro) s.appendChild(el("p", "decl-intro", dc.intro));
    if (dc.puntos && dc.puntos.length) {
      const ol = el("ol");
      dc.puntos.forEach((t) => ol.appendChild(el("li", "", t)));
      s.appendChild(ol);
    }
    if (dc.cierre) s.appendChild(el("p", "decl-cierre", dc.cierre));
    const firmas = el("div", "decl-firmas");
    const f = el("div", "decl-firma");
    f.append(el("span", "rubrica", C.de || "Piru"), el("span", "linea", dc.firma || "Firma del pingüino enamorado"));
    const sello = el("div", "decl-sello", "♥");
    sello.setAttribute("aria-hidden", "true");
    firmas.append(f, sello);
    s.appendChild(firmas);
    if (dc.testigos) s.appendChild(el("p", "decl-testigos", "Testigos: " + dc.testigos));
    return s;
  }

  function teAmoFinal(d) {
    const s = el("section", "te-amo-final");
    s.tabIndex = 0;
    s.setAttribute("role", "button");
    s.setAttribute("aria-label", (d.teAmo || "TE AMO") + ". Tócalo.");
    const cor = el("span", "te-amo-corazon", "❤️");
    cor.setAttribute("aria-hidden", "true");
    s.appendChild(cor);
    const letras = el("div", "te-amo-letras");
    letras.setAttribute("aria-hidden", "true");
    let k = 0;
    String(d.teAmo || "TE AMO").trim().split(/\s+/).forEach((palabra) => {
      const linea = el("span", "te-amo-linea");
      [...palabra].forEach((ch) => {
        const l = el("span", "l", ch);
        l.style.setProperty("--n", k++);
        linea.appendChild(l);
      });
      letras.appendChild(linea);
    });
    s.appendChild(letras);
    if (d.subTeAmo) s.appendChild(el("p", "te-amo-sub", d.subTeAmo));
    s.appendChild(el("p", "te-amo-pista", "(tócalo 💥)"));

    const reventarAqui = (x, y) => {
      estallido(x, y, { cuantos: 70, emojis: ["💗", "❤️", "💖", "💘", "🐧"], confeti: 0.45 });
      sonidoChispa();
      vibrar(25);
    };
    s.addEventListener("click", (e) => {
      const r = letras.getBoundingClientRect();
      reventarAqui(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
    });
    s.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      const r = letras.getBoundingClientRect();
      reventarAqui(r.left + r.width / 2, r.top + r.height / 2);
    });
    return s;
  }

  let observador = null;
  function observarFinal(carta) {
    if (observador) observador.disconnect();
    if (!("IntersectionObserver" in window)) {
      carta.querySelectorAll(".te-amo-final").forEach((x) => x.classList.add("encendido"));
      return;
    }
    observador = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        const t = en.target;
        observador.unobserve(t);
        if (t.classList.contains("resumen")) contarHacia(t);
        if (t.classList.contains("te-amo-final")) {
          t.classList.add("encendido");
          setTimeout(() => {
            if (modal.hidden || !t.isConnected) return;
            const r = t.querySelector(".te-amo-letras").getBoundingClientRect();
            estallido(r.left + r.width / 2, r.top + r.height / 2, { cuantos: 120, emojis: ["💗", "❤️", "💖", "✨", "🐧"], confeti: 0.5 });
            sonidoChispa();
            vibrar([30, 40, 60]);
          }, 1050);
        }
      });
    }, { threshold: 0.45 });
    carta.querySelectorAll(".resumen, .te-amo-final").forEach((x) => observador.observe(x));
  }

  function contarHacia(seccion) {
    seccion.querySelectorAll(".resumen-num[data-valor]").forEach((num, i) => {
      const fin = +num.dataset.valor;
      if (movimientoReducido) return;
      const t0 = performance.now() + i * 90;
      num.textContent = "0";
      const paso = (ahora) => {
        const t = Math.min(1, Math.max(0, (ahora - t0) / 900));
        num.textContent = String(Math.round(fin * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
  }

  function abrir(n) {
    diaAbierto = n;
    const final = !!(C.dias[n - 1] || {}).granFinal;
    armarCarta(n);
    $("#sobre-num").textContent = n;
    modal.classList.remove("abriendo", "mostrar-carta");
    modal.classList.toggle("final", final);
    if (final) reiniciarCaja();
    if (abiertos.has(n)) modal.classList.add("mostrar-carta");
    modal.hidden = false;
    document.body.classList.add("sin-scroll");
    modal.scrollTop = 0;
    requestAnimationFrame(() => modal.classList.add("visible"));
    setTimeout(() => (abiertos.has(n) ? $(".cerrar") : final ? caja : $("#sobre")).focus({ preventScroll: true }), 50);
  }

  // ---------------- La caja del día 24 ----------------
  const caja = $("#caja");
  const cajaTexto = $("#caja-texto");
  let golpes = 0;

  function reiniciarCaja() {
    golpes = 0;
    caja.className = "caja-final";
    cajaTexto.innerHTML = "Tu último regalo 🎁<br><b>Tócalo 3 veces</b>";
  }

  caja.addEventListener("animationend", (e) => {
    if (e.target.classList.contains("caja-salto")) caja.classList.remove("golpe");
  });

  caja.addEventListener("click", () => {
    if (modal.classList.contains("abriendo")) return;
    golpes++;
    if (golpes < 3 && !movimientoReducido) {
      caja.classList.remove("golpe");
      void caja.offsetWidth;
      caja.classList.add("golpe", "paso" + golpes);
      cajaTexto.innerHTML = golpes === 1 ? "¿Qué será? 👀<br><b>2 más</b>" : "¡Ya casi! 😳<br><b>1 más…</b>";
      sonidoTic(golpes);
      vibrar(golpes === 1 ? 20 : 45);
      return;
    }

    modal.classList.add("abriendo");
    caja.classList.remove("golpe");
    caja.classList.add("explota");
    const r = caja.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.5;
    sonidoBoom();
    vibrar([60, 40, 140]);
    estallido(cx, cy, { cuantos: 190, fuerza: 1.25, flash: true });
    const mc = $(".modal-caja");
    mc.classList.remove("sacudir");
    void mc.offsetWidth;
    mc.classList.add("sacudir");
    setTimeout(() => {
      modal.classList.add("mostrar-carta");
      abiertos.add(diaAbierto);
      guardarAbiertos();
      pintar();
      lluviaCorazones(70, ["💗", "❤️", "⭐", "🐧", "✨", "🎁", "🎄"]);
      fuegosArtificiales(4200);
    }, movimientoReducido ? 0 : 650);
  });

  $("#sobre").addEventListener("click", () => {
    if (modal.classList.contains("abriendo")) return;
    modal.classList.add("abriendo");
    lluviaCorazones(diaAbierto === TOTAL || (C.dias[diaAbierto - 1] || {}).especial ? 60 : 24);
    setTimeout(() => {
      modal.classList.add("mostrar-carta");
      abiertos.add(diaAbierto);
      guardarAbiertos();
      pintar();
    }, 950);
  });

  function cerrar() {
    if (modal.hidden) return;
    modal.querySelectorAll("audio, video").forEach((a) => a.pause());
    modal.querySelectorAll(".cancion iframe").forEach((f) => { f.src = f.src; });
    modal.classList.remove("visible");
    document.body.classList.remove("sin-scroll");
    setTimeout(() => { modal.hidden = true; }, 250);
    const b = document.querySelector(`.casilla[data-dia="${diaAbierto}"]`);
    if (b) b.focus({ preventScroll: true });
  }
  modal.querySelectorAll("[data-cerrar]").forEach((el) => el.addEventListener("click", cerrar));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });

  // ---------------- Efectos ----------------
  const movimientoReducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lluviaCorazones(cuantos, lista) {
    if (movimientoReducido) return;
    const simbolos = lista || ["💗", "❤️", "❄️", "🐧", "✨", "💌"];
    for (let i = 0; i < cuantos; i++) {
      const s = document.createElement("span");
      s.className = "corazon";
      s.textContent = simbolos[i % simbolos.length];
      s.style.left = Math.random() * 100 + "vw";
      s.style.fontSize = 16 + Math.random() * 22 + "px";
      s.style.animationDuration = 2.4 + Math.random() * 2.4 + "s";
      s.style.animationDelay = Math.random() * 0.8 + "s";
      s.style.setProperty("--giro", (Math.random() * 120 - 60) + "deg");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 6000);
    }
  }

  // ---- Explosión y fuegos artificiales (lienzo encima de todo) ----
  const fx = { c: null, ctx: null, parts: [], r: 1, corriendo: false, antes: 0, sprites: {} };
  const COLORES = ["#e64a5f", "#ffb7c9", "#f4c95d", "#bfe0fb", "#ffffff", "#7fd1b9", "#c7364b"];

  function fxPreparar() {
    if (fx.c) return true;
    const c = document.createElement("canvas");
    if (!c.getContext) return false;
    c.className = "fx";
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    fx.c = c;
    fx.ctx = c.getContext("2d");
    const medir = () => {
      fx.r = Math.min(window.devicePixelRatio || 1, 2);
      c.width = innerWidth * fx.r;
      c.height = innerHeight * fx.r;
    };
    medir();
    addEventListener("resize", medir);
    return true;
  }

  function sprite(e) {
    if (!fx.sprites[e]) {
      const s = document.createElement("canvas");
      s.width = s.height = 72;
      const x = s.getContext("2d");
      x.font = '54px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(e, 36, 40);
      fx.sprites[e] = s;
    }
    return fx.sprites[e];
  }

  function fxArrancar() {
    if (fx.corriendo) return;
    fx.corriendo = true;
    fx.antes = performance.now();
    requestAnimationFrame(fxPaso);
  }

  function fxPaso(ahora) {
    const { ctx, c, r } = fx;
    const dt = Math.min(3, Math.max(0.2, (ahora - fx.antes) / 16.67));
    fx.antes = ahora;
    ctx.clearRect(0, 0, c.width, c.height);
    for (let i = fx.parts.length - 1; i >= 0; i--) {
      const p = fx.parts[i];
      p.vida += dt;
      const t = p.vida / p.max;
      if (t >= 1) { fx.parts.splice(i, 1); continue; }

      if (p.tipo === "flash") {
        ctx.fillStyle = `rgba(255,248,225,${0.9 * (1 - t) * (1 - t)})`;
        ctx.fillRect(0, 0, c.width, c.height);
        continue;
      }
      if (p.tipo === "anillo") {
        const e = 1 - Math.pow(1 - t, 3);
        ctx.beginPath();
        ctx.arc(p.x, p.y, e * p.radio, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,214,102,${1 - t})`;
        ctx.lineWidth = (1 - t) * 16 * r;
        ctx.stroke();
        continue;
      }

      p.vx *= Math.pow(p.drag, dt);
      p.vy = p.vy * Math.pow(p.drag, dt) + p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      const a = t > 0.7 ? (1 - t) / 0.3 : 1;
      ctx.globalAlpha = a;

      if (p.tipo === "confeti") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.vida * 0.18 + p.fase));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      } else if (p.tipo === "emoji") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * 0.3);
        ctx.drawImage(sprite(p.e), -p.tam / 2, -p.tam / 2, p.tam, p.tam);
        ctx.restore();
      } else if (p.tipo === "chispa") {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = a * 0.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (fx.parts.length) requestAnimationFrame(fxPaso);
    else { fx.corriendo = false; ctx.clearRect(0, 0, c.width, c.height); }
  }

  // Explota desde un punto (coordenadas de la pantalla)
  function estallido(x, y, op) {
    if (movimientoReducido || !fxPreparar()) return;
    const o = Object.assign({ cuantos: 140, fuerza: 1, emojis: ["💗", "❤️", "🐧", "✨", "⭐", "🎁", "💌"], confeti: 0.65, flash: false, anillo: true }, op || {});
    const r = fx.r;
    const X = x * r, Y = y * r;
    if (o.flash) fx.parts.push({ tipo: "flash", vida: 0, max: 16 });
    if (o.anillo) fx.parts.push({ tipo: "anillo", x: X, y: Y, radio: Math.max(innerWidth, innerHeight) * 0.6 * r * o.fuerza, vida: 0, max: 42 });
    for (let i = 0; i < o.cuantos; i++) {
      const ang = Math.random() * Math.PI * 2;
      const vel = (3 + Math.random() * 13) * o.fuerza * r;
      const p = {
        x: X, y: Y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel - 3 * r,
        g: 0.2 * r, drag: 0.972,
        vida: 0, max: 85 + Math.random() * 75,
        rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 0.35
      };
      if (Math.random() < o.confeti || !o.emojis.length) {
        p.tipo = "confeti";
        p.color = COLORES[i % COLORES.length];
        p.w = (6 + Math.random() * 6) * r;
        p.h = (10 + Math.random() * 9) * r;
        p.fase = Math.random() * 6;
      } else {
        p.tipo = "emoji";
        p.e = o.emojis[i % o.emojis.length];
        p.tam = (20 + Math.random() * 24) * r;
        p.g = 0.14 * r;
      }
      fx.parts.push(p);
    }
    fxArrancar();
  }

  // Un cohete de fuegos artificiales
  function cohete(x, y) {
    if (!fxPreparar()) return;
    const r = fx.r;
    const color = COLORES[Math.floor(Math.random() * 6)];
    const n = 46;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const vel = (2.4 + Math.random() * 2.6) * r;
      fx.parts.push({
        tipo: "chispa", color, tam: (1.6 + Math.random() * 1.2) * r,
        x: x * r, y: y * r, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
        g: 0.05 * r, drag: 0.965, vida: 0, max: 60 + Math.random() * 30, rot: 0, vrot: 0
      });
    }
    for (let i = 0; i < 4; i++) {
      const ang = Math.random() * Math.PI * 2;
      fx.parts.push({
        tipo: "emoji", e: ["💗", "❤️", "⭐", "✨"][i], tam: 22 * r,
        x: x * r, y: y * r, vx: Math.cos(ang) * 2 * r, vy: Math.sin(ang) * 2 * r,
        g: 0.04 * r, drag: 0.97, vida: 0, max: 80, rot: 0, vrot: 0
      });
    }
    fxArrancar();
  }

  function fuegosArtificiales(ms) {
    if (movimientoReducido) return;
    const fin = performance.now() + ms;
    const uno = () => {
      if (performance.now() > fin || modal.hidden) return;
      cohete(innerWidth * (0.12 + Math.random() * 0.76), innerHeight * (0.1 + Math.random() * 0.38));
      if (Math.random() < 0.5) sonidoPum();
      setTimeout(uno, 380 + Math.random() * 360);
    };
    uno();
  }

  function vibrar(patron) {
    try { if (navigator.vibrate) navigator.vibrate(patron); } catch (e) { /* nada */ }
  }

  // ---- Soniditos (se generan aquí mismo, sin archivos) ----
  let audioCtx = null;
  function sonido() {
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      if (!audioCtx) audioCtx = new A();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function tono(ctx, frec, t0, dur, vol, tipo) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = tipo || "sine";
    o.frequency.setValueAtTime(frec, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }
  function ruido(ctx, t0, dur, vol, desde, hasta) {
    const largo = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, largo, ctx.sampleRate);
    const datos = buf.getChannelData(0);
    for (let i = 0; i < largo; i++) datos[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / largo, 3);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(desde, t0);
    f.frequency.exponentialRampToValueAtTime(hasta, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    src.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    src.start(t0);
  }
  function sonidoTic(n) {
    const ctx = sonido();
    if (!ctx) return;
    const t = ctx.currentTime;
    tono(ctx, n === 1 ? 587 : 784, t, 0.16, 0.12, "triangle");
    tono(ctx, n === 1 ? 880 : 1175, t + 0.07, 0.18, 0.08, "triangle");
  }
  function sonidoBoom() {
    const ctx = sonido();
    if (!ctx) return;
    const t = ctx.currentTime;
    ruido(ctx, t, 0.6, 0.55, 2400, 90);
    tono(ctx, 90, t, 0.35, 0.25, "sine");
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tono(ctx, f, t + 0.18 + i * 0.09, 0.7, 0.07, "sine"));
  }
  function sonidoChispa() {
    const ctx = sonido();
    if (!ctx) return;
    const t = ctx.currentTime;
    [1318.5, 1568, 2093].forEach((f, i) => tono(ctx, f, t + i * 0.06, 0.45, 0.05, "sine"));
  }
  function sonidoPum() {
    if (!audioCtx || audioCtx.state !== "running") return;
    ruido(audioCtx, audioCtx.currentTime, 0.35, 0.18, 1600, 120);
  }

  function nieve() {
    const c = $("#nieve");
    if (movimientoReducido || !c.getContext) return;
    const ctx = c.getContext("2d");
    let w, h, copos;
    function medir() {
      const r = Math.min(window.devicePixelRatio || 1, 2);
      w = c.width = innerWidth * r;
      h = c.height = innerHeight * r;
      const cantidad = Math.round(Math.min(90, innerWidth / 8));
      copos = Array.from({ length: cantidad }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: (Math.random() * 2.2 + 0.8) * r,
        v: (Math.random() * 0.6 + 0.3) * r,
        o: Math.random() * Math.PI * 2
      }));
    }
    function paso() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,.8)";
      for (const p of copos) {
        p.y += p.v;
        p.o += 0.01;
        p.x += Math.sin(p.o) * 0.4;
        if (p.y > h + 5) { p.y = -5; p.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(paso);
    }
    medir();
    addEventListener("resize", medir);
    requestAnimationFrame(paso);
  }

  // ---------------- Inicio ----------------
  $("#para").textContent = C.para || "ti";
  $("#de").textContent = C.de || "alguien que te quiere";
  $("#bienvenida").textContent = C.bienvenida || "";
  if (C.para) document.title = `Adviento para ${C.para} 🐧`;

  pintar();
  nieve();
  sincronizarHora().then(() => { sincronizado = true; pintar(); });

  // A medianoche se desbloquea la nueva casilla sin recargar
  setInterval(() => {
    const antes = disp;
    const ahora = disponibles(hoy());
    if (ahora !== antes) pintar();
  }, 20000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) sincronizarHora().then(pintar);
  });
})();
