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

  // ---------------- Pintar calendario ----------------
  let disp = 0;
  let hoyActual = hoy();

  function svgUso(id, clase) {
    return `<svg class="${clase}" aria-hidden="true"><use href="#${id}"/></svg>`;
  }

  function pintar() {
    hoyActual = hoy();
    disp = disponibles(hoyActual);
    const esDiciembre = hoyActual.y === AÑO && hoyActual.m === 12;
    const grid = $("#calendario");
    grid.innerHTML = "";

    ORDEN.forEach((n, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "casilla";
      b.dataset.dia = n;
      b.dataset.tono = i % 4;
      b.style.setProperty("--i", i);

      let estado;
      if (n > disp) estado = "bloqueada";
      else if (abiertos.has(n)) estado = "abierta";
      else if (esDiciembre && n === hoyActual.d) estado = "hoy";
      else estado = "nueva";
      b.classList.add(estado);

      let html = `<span class="numero">${n}</span>`;
      if (estado === "bloqueada") html += svgUso("candado", "candado");
      if (estado === "abierta") html += svgUso("pinguino", "mini-pingu");
      b.innerHTML = html;

      const etiquetas = { bloqueada: "bloqueada", abierta: "ya abierta", hoy: "¡se abre hoy!", nueva: "lista para abrir" };
      b.setAttribute("aria-label", `Día ${n}, ${etiquetas[estado]}`);
      b.addEventListener("click", () => tocar(n, b));
      grid.appendChild(b);
    });

    pintarEstado(esDiciembre);
  }

  function pintarEstado(esDiciembre) {
    const abiertasValidas = [...abiertos].filter((n) => n <= disp).length;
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
      if (d === TOTAL) {
        txt = abiertos.has(TOTAL) ? "🎄 ¡Feliz Nochebuena! Ya abriste todo" : "🎄 ¡Último día! Tu casilla 24 te espera";
      } else {
        txt = abiertos.has(d) ? "🐧 Vuelve mañana por tu siguiente sorpresa" : `💌 Hoy es ${d} de diciembre: ¡tienes una sorpresa nueva!`;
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
    if (n > disp) {
      boton.classList.remove("temblar");
      void boton.offsetWidth;
      boton.classList.add("temblar");
      const f = diasFaltan(hoyActual, n);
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
    carta.innerHTML = "";
    carta.className = d.especial ? "carta especial" : "carta";

    if (d.especial) {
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
      v.innerHTML = `<p class="vale-etiqueta">${mio ? "🏆 Te ganaste" : "🎟️ Cupón canjeable"}</p>`;
      const nombre = document.createElement("p");
      nombre.className = "vale-nombre";
      nombre.textContent = d.regalo;
      v.appendChild(nombre);
      if (d.detalleRegalo) {
        const det = document.createElement("p");
        det.className = "vale-detalle";
        det.textContent = d.detalleRegalo;
        v.appendChild(det);
      }
      const pie = document.createElement("p");
      pie.className = "vale-pie";
      pie.innerHTML = (mio ? "Ya está listo para ti " : "Válido cuando quieras · No caduca ") + svgUso("pinguino", "vale-pingu");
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

    if (C.de) {
      const firma = document.createElement("p");
      firma.className = "firma";
      firma.textContent = `Con amor, ${C.de}`;
      if (d.especial) {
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
  }

  function abrir(n) {
    diaAbierto = n;
    armarCarta(n);
    $("#sobre-num").textContent = n;
    modal.classList.remove("abriendo", "mostrar-carta");
    if (abiertos.has(n)) modal.classList.add("mostrar-carta");
    modal.hidden = false;
    document.body.classList.add("sin-scroll");
    modal.scrollTop = 0;
    requestAnimationFrame(() => modal.classList.add("visible"));
    setTimeout(() => (abiertos.has(n) ? $(".cerrar") : $("#sobre")).focus({ preventScroll: true }), 50);
  }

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

  function lluviaCorazones(cuantos) {
    if (movimientoReducido) return;
    const simbolos = ["💗", "❤️", "❄️", "🐧", "✨", "💌"];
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
  sincronizarHora().then(pintar);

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
