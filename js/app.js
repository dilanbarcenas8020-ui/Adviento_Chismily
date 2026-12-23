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
        if (faltaParte1(n)) x.classList.add("espera-parte");
        x.insertAdjacentHTML("beforeend", etiquetaPar(n));
      }
    }, espera + 1850);
  }

  // "💌 1/2" y "🎁 2/2" en las dos casillas que se abren juntas
  function etiquetaPar(n) {
    const par = grupoFinal();
    if (par.length !== 2 || !par.includes(n)) return "";
    const icono = faltaParte1(n) ? "🔒" : n === TOTAL ? "🎁" : "💌";
    return `<span class="par-final" aria-hidden="true">${icono} ${par.indexOf(n) + 1}/2</span>`;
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
      else if ((C.dias[n - 1] || {}).cartaFinal) b.classList.add("ultima-carta");
      const espera = estado !== "bloqueada" && estado !== "abierta" && faltaParte1(n);

      let html = `<span class="numero">${n}</span>`;
      if (n === TOTAL) html += `<span class="destello-oro" aria-hidden="true"></span><span class="estrella" aria-hidden="true">⭐</span>`;
      else if (b.classList.contains("ultima-carta")) html += `<span class="destello-oro" aria-hidden="true"></span><span class="estrella" aria-hidden="true">💌</span>`;
      const conCadenas = encadenada(n) && (estado === "bloqueada" || (estado !== "abierta" && !cadenasRotas.has(n)));
      if (!conCadenas && estado !== "bloqueada") html += etiquetaPar(n);
      if (espera && !conCadenas) b.classList.add("espera-parte");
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
      b.setAttribute("aria-label", espera ? `Día ${n}, se abre después de la ${parteAnterior(n)}` : `Día ${n}, ${etiquetas[estado]}`);
      b.addEventListener("click", () => tocar(n, b));
      grid.appendChild(b);
    });

    pintarEstado(esDiciembre);
    pintarNotita(esDiciembre);
    vigilarCadenas(porRomper);
  }

  // Notita en la portada para un día que ya tocaba pero se abre después (el 23)
  function pintarNotita(esDiciembre) {
    const nota = $("#notita");
    if (!nota) return;
    let texto = null;
    if (esDiciembre) {
      C.dias.forEach((d, i) => {
        const n = i + 1;
        if (d && d.notaEspera && hoyActual.d >= n && hoyActual.d < apertura(n)) texto = d.notaEspera;
      });
    }
    nota.hidden = !texto;
    if (!texto) return;
    $("#notita-texto").textContent = texto;
    $("#notita-firma").textContent = `— ${C.de || ""} ❤️`;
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
        if (!pendientes) txt = "🎄 ¡Feliz Nochebuena! Ya abriste todo";
        else if (deHoy.length < 2) txt = "🎄 ¡Último día! Tu casilla 24 te espera";
        else if (pendientes === deHoy.length) txt = `⛓️💥 ¡Cadenas rotas! Abre primero la ${deHoy[0]} 💌 para desbloquear la ${TOTAL} 🎁`;
        else {
          const falta = deHoy.find((k) => !abiertos.has(k));
          txt = falta === TOTAL ? "🎁 Ahora sí… te falta tu regalo final (24)" : `💌 Te falta tu última carta (${falta})`;
        }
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
    if (faltaParte1(n)) {
      boton.classList.remove("temblar");
      void boton.offsetWidth;
      boton.classList.add("temblar");
      const frases = (C.dias[n - 1] || {}).avisoParte1;
      aviso(frases && frases.length ? frases[Math.floor(Math.random() * frases.length)] : `💌 Primero abre la ${parteAnterior(n)}, mi amor`);
      vibrar(40);
      return;
    }
    abrir(n);
  }

  // La parte 2 (casilla 24) no se abre hasta abrir la parte 1 (casilla 23)
  function parteAnterior(n) {
    const g = grupoFinal();
    return g.length === 2 && g[1] === n ? g[0] : null;
  }
  function faltaParte1(n) {
    const p = parteAnterior(n);
    return p != null && !cerrada(n) && !abiertos.has(p);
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
    const ultima = !!d.cartaFinal && !final;
    carta.innerHTML = "";
    carta.className = final ? "carta final" : d.especial ? (ultima ? "carta especial ultima" : "carta especial") : "carta";

    if (final) carta.appendChild(foquitos());
    if (ultima) carta.appendChild(escenaFinal(d));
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
        if (ultima && !movimientoReducido && "IntersectionObserver" in window) p.classList.add("revelable");
        texto.appendChild(p);
      });
      carta.appendChild(texto);
    }

    // Foto que se revela como polaroid, entre los párrafos
    if (d.fotoRevelar && d.fotoRevelar.src) {
      const fr = fotoRevelable(d.fotoRevelar);
      const texto = carta.querySelector(".texto");
      const ps = texto ? texto.querySelectorAll(":scope > p") : [];
      const k = d.fotoRevelar.despuesDelParrafo;
      if (k && ps[k - 1]) ps[k - 1].after(fr);
      else carta.appendChild(fr);
      if (ultima && !movimientoReducido && "IntersectionObserver" in window) fr.classList.add("revelable");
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
      if (final && d.frasesPenpen && d.frasesPenpen.length) v.appendChild(penpenInteractivo(d.frasesPenpen));
      else if (final) v.insertAdjacentHTML("beforeend", svgUso("pinguino", "vale-penpen"));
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
      if (final && d.adopcion) {
        const vol = el("div", "volteable");
        vol.setAttribute("role", "button");
        vol.tabIndex = 0;
        vol.setAttribute("aria-label", "Tarjeta del regalo. Tócala para voltearla.");
        const giro = el("div", "volteable-int");
        v.classList.add("cara", "frente");
        giro.append(v, certificadoAdopcion(d.adopcion));
        vol.appendChild(giro);
        const voltear = () => { vol.classList.toggle("volteada"); sonidoTic(vol.classList.contains("volteada") ? 2 : 1); };
        vol.addEventListener("click", voltear);
        vol.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); voltear(); } });
        carta.appendChild(vol);
        carta.appendChild(el("p", "volteable-pista", d.adopcion.pista || "(toca la tarjeta para voltearla 🔄)"));
      } else {
        carta.appendChild(v);
      }

      const nota = document.createElement("p");
      nota.className = "vale-nota";
      nota.textContent = d.notaRegalo || notas[idx % notas.length];
      carta.appendChild(nota);
    }

    if (d.fotoArriba) {
      const ref = carta.querySelector(".texto");
      if (ref) carta.querySelectorAll("figure.foto").forEach((f) => carta.insertBefore(f, ref));
    }

    if (ultima && d.recuerdos) {
      const rec = recuerdosAdviento(d.recuerdos);
      if (rec) carta.appendChild(rec);
    }
    if (final) {
      carta.appendChild(resumenAdviento());
      if (d.declaracion) carta.appendChild(declaracion(d.declaracion));
    }
    if (final || ultima) {
      const cz = corazonCompartido(n);
      if (cz) carta.appendChild(cz);
    }
    if (final) carta.appendChild(teAmoFinal(d));

    if (C.de && (final || ultima)) {
      carta.appendChild(firmaAnimada());
    } else if (C.de) {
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

    if (final || ultima) observarCarta(carta);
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
      [sumar("foto") + contar((x) => x.fotoRevelar && x.fotoRevelar.src), "📸", "foto", "fotos"],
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
    if (dc.firmaElla) s.appendChild(padFirma(dc.firmaElla));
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
  function observarCarta(carta) {
    if (observador) observador.disconnect();
    const objetivos = carta.querySelectorAll(".resumen, .te-amo-final, .corazon-final, .firma-animada, .revelable, .escena-final");
    if (!("IntersectionObserver" in window)) {
      objetivos.forEach((t) => activar(t));
      return;
    }
    observador = new IntersectionObserver((entradas) => {
      let fila = 0;
      entradas.forEach((en) => {
        const t = en.target;
        const minimo = t.classList.contains("revelable") || t.classList.contains("firma-animada") ? 0.15 : 0.45;
        if (!en.isIntersecting || en.intersectionRatio < minimo) return;
        observador.unobserve(t);
        if (t.classList.contains("revelable")) t.style.transitionDelay = (fila++ * 0.22) + "s";
        activar(t);
      });
    }, { threshold: [0, 0.15, 0.45] });
    objetivos.forEach((x) => observador.observe(x));
  }

  function activar(t) {
    const c = t.classList;
    if (c.contains("firma-animada")) ajustarFirma(t);
    if (c.contains("revelable") || c.contains("firma-animada")) c.add("visto");
    if (c.contains("resumen")) contarHacia(t);
    if (c.contains("escena-final") && t.tocarEscena) setTimeout(() => { if (!modal.hidden && t.isConnected) t.tocarEscena(true); }, 900);
    if (c.contains("corazon-final") && c.contains("completo")) unirCorazon(t);
    if (c.contains("te-amo-final")) {
      c.add("encendido");
      setTimeout(() => {
        if (modal.hidden || !t.isConnected) return;
        const r = t.querySelector(".te-amo-letras").getBoundingClientRect();
        estallido(r.left + r.width / 2, r.top + r.height / 2, { cuantos: 120, emojis: ["💗", "❤️", "💖", "✨", "🐧"], confeti: 0.5 });
        sonidoChispa();
        vibrar([30, 40, 60]);
      }, 1050);
    }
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

  // ---------------- Las dos casillas finales, juntas ----------------
  function grupoFinal() {
    const g = [];
    for (let k = 1; k <= TOTAL; k++) if (apertura(k) === TOTAL) g.push(k);
    return g;
  }

  function reiniciarClase(nodo, clase) {
    nodo.classList.remove(clase);
    void nodo.offsetWidth;
    nodo.classList.add(clase);
  }

  // Pasar de una casilla final a la otra sin cerrar
  function irA(n) {
    if (cerrada(n) || faltaParte1(n)) return;
    modal.querySelectorAll("audio, video").forEach((a) => a.pause());
    modal.classList.remove("visible");
    setTimeout(() => abrir(n), 260);
  }

  // Escena de noche con aurora y los dos pingüinos (última carta)
  function escenaFinal(d) {
    const es = el("div", "escena-final");
    es.setAttribute("role", "button");
    es.tabIndex = 0;
    es.setAttribute("aria-label", "Dos pingüinos bajo la aurora. Tócalos.");
    es.innerHTML =
      '<span class="ef-aurora"></span><span class="ef-estrellas"></span><span class="ef-luna"></span>' +
      '<span class="ef-nieve"></span><span class="ef-fugaz"></span><span class="ef-hielo"></span>' +
      `<span class="ef-pingu izq">${svgUso("pinguino", "")}</span>` +
      `<span class="ef-pingu der">${svgUso("pinguino", "")}</span>` +
      '<span class="ef-corazon">💗</span>' +
      '<span class="ef-globo izq"></span><span class="ef-globo der"></span>' +
      '<span class="ef-parte"></span><span class="ef-pista">(tócanos 🐧)</span>';
    es.querySelector(".ef-parte").textContent = d.parte || "Tu última carta";
    const frases = (d.escena && d.escena.frases && d.escena.frases.length) ? d.escena.frases : [["Te amo 💗", "🙈"]];
    let i = 0, espera = 0;
    const gi = es.querySelector(".ef-globo.izq");
    const gd = es.querySelector(".ef-globo.der");
    const tocar = (sola) => {
      const [dice, responde] = frases[i++ % frases.length];
      clearTimeout(espera);
      gd.classList.remove("ver");
      gi.textContent = dice;
      reiniciarClase(gi, "ver");
      reiniciarClase(es.querySelector(".ef-pingu.izq"), "salta");
      reiniciarClase(es.querySelector(".ef-fugaz"), "pasa");
      if (sola !== true) { sonidoChispa(); vibrar(15); es.classList.add("tocada"); }
      espera = setTimeout(() => {
        gd.textContent = responde;
        reiniciarClase(gd, "ver");
        reiniciarClase(es.querySelector(".ef-pingu.der"), "salta");
        reiniciarClase(es.querySelector(".ef-corazon"), "sube");
        if (sola !== true) sonidoSqueak();
      }, 800);
    };
    es.tocarEscena = tocar;
    es.addEventListener("click", () => tocar());
    es.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tocar(); } });
    es.addEventListener("animationend", (e) => {
      if (e.target.classList.contains("ef-corazon")) e.target.classList.remove("sube");
      if (e.target.classList.contains("ef-pingu")) e.target.classList.remove("salta");
    });
    return es;
  }

  // Tira de polaroids con todas las fotos del adviento
  function recuerdosAdviento(titulo) {
    const fotos = [];
    C.dias.forEach((x, i) => {
      if (!x) return;
      const pies = lista(x.pieDeFoto);
      lista(x.foto).forEach((src, j) => fotos.push({ src, pie: pies[j] || "", dia: i + 1 }));
    });
    if (!fotos.length) return null;
    const s = el("section", "recuerdos");
    s.append(el("h3", "", titulo), el("p", "recuerdos-pista", "Desliza y toca para voltearlas 👆"));
    const tira = el("div", "recuerdos-tira");
    fotos.forEach((f, k) => {
      const tarjeta = el("button", "polaroid");
      tarjeta.type = "button";
      tarjeta.style.setProperty("--g", (k % 2 ? 3 : -3) + "deg");
      tarjeta.setAttribute("aria-label", `Foto del día ${f.dia}. Toca para voltearla.`);
      const giro = el("span", "polaroid-int");
      const frente = el("span", "polaroid-cara frente");
      const img = document.createElement("img");
      img.src = f.src;
      img.alt = f.pie || `Foto del día ${f.dia}`;
      img.loading = "lazy";
      img.addEventListener("error", () => tarjeta.remove());
      frente.append(img, el("span", "polaroid-dia", `Día ${f.dia}`));
      const atras = el("span", "polaroid-cara atras");
      atras.append(el("span", "polaroid-num", String(f.dia)), el("span", "polaroid-mes", "de diciembre"), el("span", "polaroid-pie", f.pie || "💗"));
      giro.append(frente, atras);
      tarjeta.appendChild(giro);
      tarjeta.addEventListener("click", () => { tarjeta.classList.toggle("volteada"); sonidoTic(1); });
      tira.appendChild(tarjeta);
    });
    s.appendChild(tira);
    return s;
  }

  // Las dos mitades del corazón: una en cada casilla final
  const MITAD_IZQ = "M50 16 C46 8 38 2 28 2 C14 2 2 13 2 28 C2 48 20 66 50 88 L46 76 L53 64 L46 52 L53 40 L47 28 Z";
  const MITAD_DER = "M50 16 C54 8 62 2 72 2 C86 2 98 13 98 28 C98 48 80 66 50 88 L46 76 L53 64 L46 52 L53 40 L47 28 Z";

  const CORAZON_ENTERO = "M50 16 C46 8 38 2 28 2 C14 2 2 13 2 28 C2 48 20 66 50 88 C80 66 98 48 98 28 C98 13 86 2 72 2 C62 2 54 8 50 16 Z";

  function corazonCompartido(n) {
    const g = grupoFinal();
    if (g.length !== 2 || !g.includes(n)) return null;
    const [a, b] = g;
    const cfg = C.corazonFinal || {};
    const tiene = (k) => k === n || abiertos.has(k);
    const completo = tiene(a) && tiene(b);
    const s = el("section", "corazon-final" + (completo ? " completo" : ""));
    s.appendChild(el("h3", "", cfg.titulo || "Las dos mitades 💞"));
    if (!completo && cfg.explica) s.appendChild(el("p", "cf-explica", cfg.explica));
    const esc = el("div", "cf-escenario");
    // La foto del 22 se parte en dos: una mitad en cada casilla
    const foto = cfg.foto ? String(cfg.foto).replace(/"/g, "") : null;
    const enc = Object.assign({ x: -7, y: -44, ancho: 110, alto: 195.6 }, cfg.encuadre || {});
    const imagen = (id) => foto
      ? `<image class="cf-foto" href="${foto}" x="${enc.x}" y="${enc.y}" width="${enc.ancho}" height="${enc.alto}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`
      : "";
    const pieza = (clase, id, d, conFoto) => {
      return `<svg class="${clase}" viewBox="0 0 100 90" aria-hidden="true">` +
        `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>` +
        `<path class="cf-relleno" d="${d}"/>${conFoto ? imagen(id) : ""}<path class="cf-contorno" d="${d}"/></svg>`;
    };
    if (foto) s.classList.add("con-foto");
    esc.innerHTML =
      '<div class="cf-corazon">' +
      pieza(`cf-mitad izq ${tiene(a) ? "tiene" : "falta"}`, "cf-recorte-izq", MITAD_IZQ, tiene(a)) +
      pieza(`cf-mitad der ${tiene(b) ? "tiene" : "falta"}`, "cf-recorte-der", MITAD_DER, tiene(b)) +
      (completo ? pieza("cf-entero", "cf-recorte-todo", CORAZON_ENTERO, true) : "") +
      '</div>' +
      `<span class="cf-pingu izq">${svgUso("pinguino", "")}</span>` +
      `<span class="cf-pingu der">${svgUso("pinguino", "")}</span>`;
    esc.append(
      el("span", "cf-etiqueta izq", tiene(a) ? `casilla ${a} ✔` : `casilla ${a} ❓`),
      el("span", "cf-etiqueta der", tiene(b) ? `casilla ${b} ✔` : `casilla ${b} ❓`)
    );
    if (completo && foto && cfg.pieFoto) esc.appendChild(el("span", "cf-pie-foto", cfg.pieFoto));
    s.appendChild(esc);
    const otro = tiene(a) ? b : a;
    const falta = otro === TOTAL ? cfg.faltaRegalo : cfg.faltaCarta;
    s.appendChild(el("p", "cf-texto", completo ? (cfg.completo || "¡Corazón completo! ❤️") : (falta || cfg.falta || "Te falta la otra mitad 👀")));
    if (completo) {
      s.appendChild(el("p", "cf-pista", cfg.pista || "(toca el corazón 💓)"));
      esc.setAttribute("role", "button");
      esc.tabIndex = 0;
      esc.setAttribute("aria-label", "Corazón completo. Tócalo.");
      const latir = () => {
        const r = esc.querySelector(".cf-corazon").getBoundingClientRect();
        estallido(r.left + r.width / 2, r.top + r.height / 2, { cuantos: 60, fuerza: 0.7, emojis: ["💗", "❤️", "💖", "💘"], confeti: 0.35 });
        reiniciarClase(esc.querySelector(".cf-corazon"), "golpe");
        sonidoChispa();
        vibrar(25);
      };
      esc.addEventListener("click", latir);
      esc.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); latir(); } });
    } else {
      const boton = el("button", "cf-boton", otro === TOTAL ? (cfg.botonRegalo || "Ir por la otra mitad 🎁") : (cfg.botonCarta || "Ir por la otra mitad 💌"));
      boton.type = "button";
      boton.addEventListener("click", () => irA(otro));
      s.appendChild(boton);
    }
    return s;
  }

  const CLAVE_CORAZON = "adviento-chismily-corazon-" + AÑO;
  let corazonCelebrado = false;
  if (!vistaPrevia) { try { corazonCelebrado = localStorage.getItem(CLAVE_CORAZON) === "1"; } catch (_) { /* nada */ } }

  function unirCorazon(sec) {
    if (movimientoReducido) { sec.classList.add("unidos", "latiendo"); return; }
    setTimeout(() => {
      if (!sec.isConnected) return;
      sec.classList.add("unidos");
      setTimeout(() => {
        if (!sec.isConnected || modal.hidden) return;
        sec.classList.add("latiendo");
        const r = sec.querySelector(".cf-corazon").getBoundingClientRect();
        estallido(r.left + r.width / 2, r.top + r.height / 2, { cuantos: 100, fuerza: 0.85, emojis: ["💗", "❤️", "💖", "✨", "🐧"], confeti: 0.45 });
        sonidoBoom();
        vibrar([30, 40, 80]);
        if (!corazonCelebrado) {
          corazonCelebrado = true;
          if (!vistaPrevia) { try { localStorage.setItem(CLAVE_CORAZON, "1"); } catch (_) { /* nada */ } }
          fuegosArtificiales(3600);
        }
      }, 1150);
    }, 450);
  }

  // Polaroid sin revelar: hay que "sacudirla" (tocarla) para que aparezca la foto
  const CLAVE_REVELADA = "adviento-chismily-revelada-" + AÑO;
  function fotoRevelable(cfg) {
    const f = el("figure", "revelar");
    f.setAttribute("role", "button");
    f.tabIndex = 0;
    f.setAttribute("aria-label", "Foto sin revelar. Tócala para sacudirla.");
    const marco = el("div", "revelar-marco");
    const cuadro = el("div", "revelar-foto");
    const img = document.createElement("img");
    img.src = cfg.src;
    img.alt = cfg.alt || "Nosotros el 22 de diciembre";
    img.decoding = "async";
    const velo = el("span", "revelar-velo");
    cuadro.append(img, velo, el("span", "revelar-flash"));
    marco.append(el("span", "revelar-cinta"), cuadro, el("figcaption", "revelar-pie", cfg.pie || ""));
    const instr = el("div", "revelar-instruccion", cfg.instruccion || "Sacúdela como polaroid 📸");
    f.append(marco, instr, el("div", "revelar-pista", cfg.pista || "(tócala para sacudirla)"));
    if (cfg.nota) f.appendChild(el("div", "revelar-nota", cfg.nota));

    const TOQUES = 4;
    const pasos = cfg.pasos || [];
    let toques = 0, lista = false;
    const pintarP = (p) => {
      img.style.filter = `brightness(${(0.3 + 0.7 * p).toFixed(3)}) contrast(${(0.55 + 0.45 * p).toFixed(3)}) saturate(${p.toFixed(3)}) sepia(${(0.8 * (1 - p)).toFixed(3)}) blur(${(6 * (1 - p)).toFixed(2)}px)`;
      velo.style.opacity = (Math.pow(1 - p, 0.8) * 0.94).toFixed(3);
    };
    const marcarRevelada = () => {
      lista = true;
      f.classList.add("revelada");
      f.setAttribute("aria-label", img.alt);
    };

    let guardada = false;
    if (!vistaPrevia) { try { guardada = localStorage.getItem(CLAVE_REVELADA) === "1"; } catch (_) { /* nada */ } }
    pintarP(guardada ? 1 : 0);
    if (guardada) marcarRevelada();

    const tocar = () => {
      if (!movimientoReducido) reiniciarClase(marco, "sacude");
      if (lista) {
        if (!f.classList.contains("revelada")) return;
        const r = cuadro.getBoundingClientRect();
        estallido(r.left + r.width / 2, r.top + r.height * 0.4, { cuantos: 24, fuerza: 0.45, emojis: ["💗", "❤️", "📸", "✨"], confeti: 0.3, anillo: false });
        sonidoChispa();
        vibrar(15);
        return;
      }
      toques = movimientoReducido ? TOQUES : toques + 1;
      const p = Math.min(1, toques / TOQUES);
      pintarP(p);
      sonidoTic(toques);
      vibrar(25);
      if (p < 1) {
        if (pasos[toques - 1]) instr.textContent = pasos[toques - 1];
        return;
      }
      lista = true;
      instr.textContent = cfg.revelando || "📸 Revelando…";
      setTimeout(() => {
        marcarRevelada();
        if (!vistaPrevia) { try { localStorage.setItem(CLAVE_REVELADA, "1"); } catch (_) { /* nada */ } }
        if (!f.isConnected) return;
        reiniciarClase(f, "flash");
        sonidoFoto();
        vibrar([20, 30, 70]);
        const r = cuadro.getBoundingClientRect();
        estallido(r.left + r.width / 2, r.top + r.height / 2, { cuantos: 90, fuerza: 0.7, emojis: ["📸", "💗", "❤️", "✨", "🐧"], confeti: 0.45 });
      }, movimientoReducido ? 0 : 950);
    };
    f.addEventListener("click", tocar);
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tocar(); } });
    return f;
  }

  // "Con amor, Piru" que se escribe solito
  function firmaAnimada() {
    const f = el("p", "firma firma-animada");
    f.setAttribute("aria-label", `Con amor, ${C.de}`);
    f.appendChild(el("span", "sello-carta", "♥"));
    f.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 240 54" aria-hidden="true"><text x="238" y="42" text-anchor="end"></text></svg>');
    f.querySelector("text").textContent = `Con amor, ${C.de}`;
    return f;
  }

  function ajustarFirma(f) {
    const svg = f.querySelector("svg");
    const txt = f.querySelector("text");
    let largo = 0;
    try { largo = txt.getComputedTextLength(); } catch (_) { /* nada */ }
    if (!largo) return;
    const ancho = Math.ceil(largo + 8);
    svg.setAttribute("viewBox", `0 0 ${ancho} 54`);
    txt.setAttribute("x", ancho - 3);
    svg.style.width = Math.round(ancho * 0.86) + "px";
  }

  // Penpen Claus que habla cuando lo tocas
  function penpenInteractivo(frases) {
    const z = el("span", "penpen-zona");
    z.setAttribute("role", "button");
    z.tabIndex = 0;
    z.setAttribute("aria-label", "Penpen. Tócalo.");
    z.innerHTML = svgUso("pinguino", "vale-penpen");
    const globo = el("span", "penpen-globo");
    z.appendChild(globo);
    let i = 0;
    const tocar = (e) => {
      if (e) e.stopPropagation();
      globo.textContent = frases[i++ % frases.length];
      reiniciarClase(globo, "ver");
      reiniciarClase(z, "salta");
      sonidoSqueak();
      vibrar(15);
      const r = z.getBoundingClientRect();
      estallido(r.left + r.width / 2, r.top + r.height * 0.35, { cuantos: 16, fuerza: 0.35, emojis: ["💗", "❄️", "✨"], confeti: 0.3, anillo: false });
    };
    z.addEventListener("click", tocar);
    z.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tocar(e); } });
    z.addEventListener("animationend", (e) => { if (e.target.classList.contains("vale-penpen")) z.classList.remove("salta"); });
    return z;
  }

  function certificadoAdopcion(cfg) {
    const c = el("div", "vale vale-oro certificado cara atras");
    c.appendChild(el("p", "cert-titulo", cfg.titulo || "📄 Certificado de adopción"));
    const datos = el("dl", "cert-datos");
    (cfg.filas || []).forEach(([k, v]) => datos.append(el("dt", "", k), el("dd", "", v)));
    c.appendChild(datos);
    if (cfg.sello) c.appendChild(el("span", "cert-sello", cfg.sello));
    return c;
  }

  // Ella también firma la declaración
  const CLAVE_FIRMA = "adviento-chismily-firma-" + AÑO;
  function padFirma(cfg) {
    const s = el("div", "firma-ella");
    const cajaF = el("div", "fe-caja");
    const lienzo = document.createElement("canvas");
    lienzo.className = "fe-lienzo";
    lienzo.setAttribute("aria-label", "Espacio para firmar con el dedo");
    const imagen = document.createElement("img");
    imagen.className = "fe-imagen";
    imagen.alt = "Tu firma";
    cajaF.append(lienzo, imagen, el("span", "fe-placeholder", cfg.placeholder || "Firma aquí con tu dedito ✍️"), el("span", "fe-sello", cfg.sello || "Aceptada ✔"));
    const botones = el("div", "fe-botones");
    const borrar = el("button", "fe-borrar", "Borrar");
    borrar.type = "button";
    const aceptar = el("button", "fe-aceptar", "Aceptar ✔");
    aceptar.type = "button";
    aceptar.disabled = true;
    botones.append(borrar, aceptar);
    s.append(cajaF, el("span", "fe-linea", cfg.etiqueta || "Firma de la pingüina (tú)"), botones,
      el("p", "fe-mensaje", cfg.aceptada || "Declaración aceptada 😏"), el("p", "fe-pista", cfg.pista || "📸 Mándame captura cuando firmes"));

    let ctx = null, dibujando = false, ultimo = null, puntos = 0, firmada = false;
    const preparar = () => {
      const r = lienzo.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      const k = Math.min(window.devicePixelRatio || 1, 2);
      lienzo.width = Math.round(r.width * k);
      lienzo.height = Math.round(r.height * k);
      ctx = lienzo.getContext("2d");
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#1b3a63";
      ctx.fillStyle = "#1b3a63";
      ctx.lineWidth = 2.6;
      return true;
    };
    const pos = (e) => {
      const r = lienzo.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (lienzo.clientWidth / r.width || 1), y: (e.clientY - r.top) * (lienzo.clientHeight / r.height || 1) };
    };
    lienzo.addEventListener("pointerdown", (e) => {
      if (firmada) return;
      if (!ctx && !preparar()) return;
      e.preventDefault();
      dibujando = true;
      ultimo = pos(e);
      try { lienzo.setPointerCapture(e.pointerId); } catch (_) { /* nada */ }
      ctx.beginPath();
      ctx.arc(ultimo.x, ultimo.y, 1.3, 0, Math.PI * 2);
      ctx.fill();
      cajaF.classList.add("con-tinta");
    });
    lienzo.addEventListener("pointermove", (e) => {
      if (!dibujando) return;
      e.preventDefault();
      const p = pos(e);
      ctx.beginPath();
      ctx.moveTo(ultimo.x, ultimo.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ultimo = p;
      if (++puntos > 10) aceptar.disabled = false;
    });
    const soltar = () => { dibujando = false; };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => lienzo.addEventListener(ev, soltar));

    const ponerFirmada = (datos, animar) => {
      firmada = true;
      if (datos) imagen.src = datos;
      s.classList.add("aceptada");
      if (!animar) s.classList.add("ya");
      borrar.textContent = "Volver a firmar";
    };
    aceptar.addEventListener("click", () => {
      if (firmada || aceptar.disabled) return;
      let datos = null;
      try { datos = lienzo.toDataURL("image/png"); } catch (_) { /* nada */ }
      if (datos && !vistaPrevia) { try { localStorage.setItem(CLAVE_FIRMA, datos); } catch (_) { /* nada */ } }
      ponerFirmada(null, true);
      const r = cajaF.getBoundingClientRect();
      estallido(r.left + r.width / 2, r.top + r.height / 2, { cuantos: 80, fuerza: 0.75, emojis: ["💗", "✨", "🐧", "📜"], confeti: 0.5 });
      sonidoSello();
      vibrar([30, 50, 90]);
    });
    borrar.addEventListener("click", () => {
      if (ctx) ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      firmada = false;
      puntos = 0;
      aceptar.disabled = true;
      imagen.removeAttribute("src");
      s.classList.remove("aceptada", "ya");
      cajaF.classList.remove("con-tinta");
      borrar.textContent = "Borrar";
      if (!vistaPrevia) { try { localStorage.removeItem(CLAVE_FIRMA); } catch (_) { /* nada */ } }
    });

    let guardada = null;
    if (!vistaPrevia) { try { guardada = localStorage.getItem(CLAVE_FIRMA); } catch (_) { /* nada */ } }
    if (guardada) ponerFirmada(guardada, false);
    return s;
  }

  function textoSobre(lineas) {
    const st = $(".sobre-texto");
    st.textContent = "";
    lineas.forEach((t, i) => {
      if (i) st.appendChild(document.createElement("br"));
      if (i === lineas.length - 1 && lineas.length > 1) st.appendChild(el("b", "", t));
      else st.appendChild(document.createTextNode(t));
    });
  }

  let parte2Lista = null;
  function abrir(n) {
    if (n === parte2Lista) parte2Lista = null;
    diaAbierto = n;
    const dd = C.dias[n - 1] || {};
    const final = !!dd.granFinal;
    const ultima = !!dd.cartaFinal && !final;
    armarCarta(n);
    modal.classList.remove("abriendo", "mostrar-carta");
    modal.classList.toggle("final", final);
    modal.classList.toggle("ultima", ultima);
    reiniciarSello();
    if (ultima) {
      textoSobre([(dd.parte ? dd.parte + " · " : "") + "Tu última carta 💌", "Mantén presionado el sello"]);
    } else {
      $(".sobre-texto").innerHTML = 'Día <b id="sobre-num"></b> · toca para abrir';
      $("#sobre-num").textContent = n;
    }
    if (final) reiniciarCaja(dd);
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

  function reiniciarCaja(d) {
    golpes = 0;
    caja.className = "caja-final";
    cajaTexto.textContent = "";
    cajaTexto.append((d && d.parte ? d.parte + " · " : "") + "Tu regalo final 🎁", document.createElement("br"), el("b", "", "Tócalo 3 veces"));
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

  function abrirSobre() {
    if (modal.classList.contains("abriendo")) return;
    modal.classList.add("abriendo");
    lluviaCorazones(diaAbierto === TOTAL || (C.dias[diaAbierto - 1] || {}).especial ? 60 : 24);
    setTimeout(() => {
      modal.classList.add("mostrar-carta");
      if (!abiertos.has(diaAbierto)) parte2Lista = grupoFinal().find((k) => parteAnterior(k) === diaAbierto) || null;
      abiertos.add(diaAbierto);
      guardarAbiertos();
      pintar();
    }, 950);
  }

  const sobre = $("#sobre");
  sobre.addEventListener("click", (e) => {
    if (modal.classList.contains("ultima")) {
      // La última carta se abre manteniendo presionado el sello
      if (e.detail === 0 || movimientoReducido) romperSello();
      return;
    }
    abrirSobre();
  });

  const anillo = sobre.querySelector(".sello-anillo .progreso");
  const CIRCULO = 2 * Math.PI * 54;
  let presion = 0, presionando = false, rafSello = 0, tSello = 0;

  function sobreUltimaActivo() {
    return modal.classList.contains("ultima") && !modal.classList.contains("abriendo") && !modal.classList.contains("mostrar-carta");
  }
  function pintarPresion() {
    if (anillo) anillo.style.strokeDashoffset = String(CIRCULO * (1 - presion));
    sobre.classList.toggle("tiembla1", presion > 0.1 && presion <= 0.6);
    sobre.classList.toggle("tiembla2", presion > 0.6);
    ajustarZumbido(presion);
  }
  function bucleSello(t) {
    const dt = Math.min(50, Math.max(0, t - tSello));
    tSello = t;
    presion = Math.max(0, Math.min(1, presion + (presionando ? dt / 1300 : -dt / 550)));
    pintarPresion();
    if (presion >= 1) { rafSello = 0; presionando = false; romperSello(); return; }
    if (presionando || presion > 0) rafSello = requestAnimationFrame(bucleSello);
    else { rafSello = 0; pararZumbido(); }
  }
  function reiniciarSello() {
    presion = 0;
    presionando = false;
    if (rafSello) cancelAnimationFrame(rafSello);
    rafSello = 0;
    pararZumbido();
    sobre.classList.remove("tiembla1", "tiembla2");
    if (anillo) anillo.style.strokeDashoffset = String(CIRCULO);
  }
  function romperSello() {
    if (!sobreUltimaActivo()) return;
    pararZumbido();
    sobre.classList.remove("tiembla1", "tiembla2");
    if (anillo) anillo.style.strokeDashoffset = "0";
    const r = sobre.querySelector(".sello-final").getBoundingClientRect();
    sonidoCrack();
    vibrar([40, 30, 110]);
    estallido(r.left + r.width / 2, r.top + r.height / 2, { cuantos: 120, fuerza: 0.9, emojis: ["💌", "❤️", "✨", "⭐", "💗"], confeti: 0.55, flash: true });
    abrirSobre();
  }
  sobre.addEventListener("pointerdown", (e) => {
    if (!sobreUltimaActivo() || movimientoReducido) return;
    e.preventDefault();
    presionando = true;
    try { sobre.setPointerCapture(e.pointerId); } catch (_) { /* nada */ }
    iniciarZumbido();
    textoSobre(["Sigue presionando… 🤞", "¡Ya casi se rompe!"]);
    if (!rafSello) { tSello = performance.now(); rafSello = requestAnimationFrame(bucleSello); }
  });
  const soltarSello = () => {
    if (!presionando) return;
    presionando = false;
    if (sobreUltimaActivo()) textoSobre(["¡No lo sueltes! 👆", "Mantenlo presionado hasta que se rompa"]);
  };
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => sobre.addEventListener(ev, soltarSello));
  sobre.addEventListener("contextmenu", (e) => { if (modal.classList.contains("ultima")) e.preventDefault(); });

  function cerrar() {
    if (modal.hidden) return;
    reiniciarSello();
    modal.querySelectorAll("audio, video").forEach((a) => a.pause());
    modal.querySelectorAll(".cancion iframe").forEach((f) => { f.src = f.src; });
    modal.classList.remove("visible");
    document.body.classList.remove("sin-scroll");
    setTimeout(() => { modal.hidden = true; }, 250);
    const b = document.querySelector(`.casilla[data-dia="${diaAbierto}"]`);
    if (b) b.focus({ preventScroll: true });
    if (parte2Lista != null) {
      const k = parte2Lista;
      parte2Lista = null;
      setTimeout(() => {
        const t = document.querySelector(`.casilla[data-dia="${k}"]`);
        if (t) {
          reiniciarClase(t, "liberada");
          const r = t.getBoundingClientRect();
          if (r.bottom > 0 && r.top < innerHeight) {
            estallido(r.left + r.width / 2, r.top + r.height / 2, { cuantos: 40, fuerza: 0.5, emojis: ["🎁", "✨", "⭐", "💗"], confeti: 0.5, anillo: false });
          }
        }
        sonidoChispa();
        vibrar([20, 40, 20]);
        aviso((C.dias[k - 1] || {}).avisoListo || `🎁 ¡Listo! Ya puedes abrir la parte 2 (la ${k})`);
      }, 380);
    }
  }
  modal.querySelectorAll("[data-cerrar]").forEach((el) => el.addEventListener("click", cerrar));

  // Si toca la notita, salen corazoncitos
  const notita = $("#notita");
  if (notita) notita.addEventListener("click", (e) => {
    reiniciarClase(notita, "brinca");
    estallido(e.clientX, e.clientY, { cuantos: 26, fuerza: 0.45, emojis: ["💗", "❤️", "🐧", "✨"], confeti: 0.3, anillo: false });
    sonidoChispa();
    vibrar(15);
  });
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
  let zumbido = null;
  function iniciarZumbido() {
    const ctx = sonido();
    if (!ctx || zumbido) return;
    try {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(220, ctx.currentTime);
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.08);
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      zumbido = { o, g };
    } catch (e) { zumbido = null; }
  }
  function ajustarZumbido(p) {
    if (!zumbido || !audioCtx) return;
    zumbido.o.frequency.setTargetAtTime(220 + p * 700, audioCtx.currentTime, 0.03);
  }
  function pararZumbido() {
    if (!zumbido || !audioCtx) { zumbido = null; return; }
    const { o, g } = zumbido;
    zumbido = null;
    try {
      const t = audioCtx.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.stop(t + 0.15);
    } catch (e) { /* nada */ }
  }
  function sonidoCrack() {
    const ctx = sonido();
    if (!ctx) return;
    const t = ctx.currentTime;
    ruido(ctx, t, 0.18, 0.6, 6000, 1500);
    ruido(ctx, t + 0.02, 0.45, 0.4, 1200, 90);
    tono(ctx, 110, t, 0.3, 0.2, "sine");
    [880, 1108.7, 1318.5, 1760].forEach((f, i) => tono(ctx, f, t + 0.2 + i * 0.09, 0.7, 0.06, "sine"));
  }
  function sonidoFoto() {
    const ctx = sonido();
    if (!ctx) return;
    const t = ctx.currentTime;
    ruido(ctx, t, 0.05, 0.55, 6000, 2500);
    ruido(ctx, t + 0.09, 0.07, 0.4, 4000, 1500);
    [1318.5, 1760, 2093].forEach((fr, i) => tono(ctx, fr, t + 0.28 + i * 0.08, 0.5, 0.05, "sine"));
  }
  function sonidoSqueak() {
    const ctx = sonido();
    if (!ctx) return;
    const t = ctx.currentTime;
    tono(ctx, 1400, t, 0.09, 0.07, "triangle");
    tono(ctx, 1900, t + 0.08, 0.12, 0.07, "triangle");
  }
  function sonidoSello() {
    const ctx = sonido();
    if (!ctx) return;
    const t = ctx.currentTime;
    ruido(ctx, t, 0.25, 0.5, 900, 80);
    tono(ctx, 140, t, 0.22, 0.25, "sine");
    [1046.5, 1568].forEach((f, i) => tono(ctx, f, t + 0.15 + i * 0.1, 0.5, 0.05, "sine"));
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
