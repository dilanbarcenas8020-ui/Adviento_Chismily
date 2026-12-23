// =====================================================================
//  ✏️  AQUÍ VA TODO LO QUE ELLA VA A VER CADA DÍA
// =====================================================================
//
//  Cada día tiene estas partes (todas son opcionales):
//
//    titulo:    el título de la carta.
//    carta:     el texto. Deja una línea vacía para empezar otro párrafo.
//    foto:      la ruta de una imagen dentro de la carpeta "fotos".
//               Ejemplo:  foto: "fotos/dia01.jpg"
//               Para varias fotos:  foto: ["fotos/dia01a.jpg", "fotos/dia01b.jpg"]
//    pieDeFoto: un texto debajo de la foto (o una lista si hay varias).
//    audio:     la ruta de un mensaje de voz dentro de la carpeta "audios".
//               Ejemplo:  audio: "audios/dia01.mp3"
//    cancion:   link de YouTube o Spotify; se reproduce dentro de la carta.
//    tituloCancion / notaCancion: nombre de la canción y una notita debajo.
//    especial:  true para decorar la carta como especial (con cinta e insignia).
//    video:     ruta de un video dentro de "videos" (mp4). portadaVideo: imagen de portada.
//    regalo:    un vale de regalo. Ejemplo:  regalo: "Un heladito 🍦"
//    detalleRegalo: texto chiquito debajo del regalo (opcional).
//    notaRegalo:    para cambiar la frase de "sin pena" de ese vale (opcional).
//    escogidoPorMi: true si el regalo ya lo escogiste tú (ella no lo elige).
//    granFinal: true solo en el día 24 (caja que explota, foquitos, resumen,
//               declaración y TE AMO gigante). Sus textos están en ese día.
//    cartaFinal: true en el día 23 (sobre con sello que se rompe, escena de
//               pingüinos, fotitos y la mitad del corazón).
//    corazonFinal (abajo de "bienvenida"): textos del corazón que se arma
//               con las dos casillas finales.
//
//  Si algo no lo vas a usar, déjalo en null o bórralo.
//  Cuidado: cada texto va entre comillas invertidas `así` y cada día
//  termina con }, (llave y coma).
// =====================================================================

window.CALENDARIO = {
  año: 2026,
  para: "Chismily",
  de: "Piru",
  bienvenida: "Hola, amorcito. Cada día de diciembre te puse una cosilla. Espero te guste, y conste: aunque intentes adelantarte, no podrás, pequeña pibble. 🐧",

  // Las casillas 23 y 24 guardan cada una la mitad de un corazón
  corazonFinal: {
    titulo: "Las dos mitades 💞",
    explica: "Tu última carta y tu regalo final se abren juntos, y cada uno guarda una mitad de este corazón.",
    // La foto del 22 se parte en dos: yo en la mitad de la 23 y tú en la de la 24
    foto: "fotos/22-diciembre.jpg",
    pieFoto: "Tú y yo · 22 de diciembre 📸",
    faltaRegalo: "Aquí falta alguien muy bonita y tierna 👀… tu otra mitad está en la parte dos, en mi perfil de TikTok (solo referencia, ehh JAJAJA, no es lit) 🎁",
    faltaCarta: "Aquí falta alguien 👀… tu otra mitad está en tu última carta 💌",
    botonRegalo: "Ir por la otra mitad 🎁",
    botonCarta: "Ir por la otra mitad 💌",
    completo: "¡Corazón completo! Así como tú y yo, mi amor ❤️🐧",
    pista: "(tócalo 💓)"
  },

  dias: [
    // ---------------- Día 1 ----------------
    {
      titulo: "Nuestra canción de diciembre 🎶",
      carta: `Te dedico esta canción, mi pibblecita, para iniciar al gobierno 🫡`,
      cancion: "https://youtu.be/Ne7KwLfIkrY",
      tituloCancion: "Diciembre · Eslabón Armado",
      notaCancion: `Esta canción es de nosotros porque diciembre siempre me va a saber a ti, por ser el mes de nuestra primera cita. Contigo hasta el frío se siente bonito, y no hay frío que sienta si estoy contigo ahhhh JAJAJA.

Si por mí fuera, te bajaba la luna… pero por ahora empiezo con 24 sorpresitas, una por día, para que nunca se te olvide lo mucho que te amo. 🌙🐧`,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 2 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Un poderoso llaverito 🔑",
      escogidoPorMi: true,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 3 ----------------
    {
      titulo: "Mi primera carta para ti 💌",
      especial: true,
      cinta: "✨ Primera carta del adviento ✨",
      insignia: "Mañana cumplimos 10 meses 💗",
      carta: `Hola, mi amorcito.

Espero te esté gustando este calendario de adviento que te hice con mucho cariño y esfuerzo, con todo mi corazón. Esta carta te llegará un día antes de nuestro décimo mes; esto de hecho era parte del regalo de nuestro día del mes, pero no me podía esperar, así que lo inicié antes para que quedara mejor.

Te amo muchísimo, mi amor. Neta no puedo esperar para que por fin tengamos 10 meses, y neta que pronto se viene el tremendo año juntos de relación.

Siempre, siempre me encantará hacerte la persona más feliz, deseada y amada del mundo. Sé que a veces se me puede ir, pero no puedo controlar mis cosas personales, más aparte de ser como siempre soy contigo. No lo pongo de excusa, sino como un tipo de aviso del porqué luego no parece que me esfuerzo mucho por lo nuestro.

Tengo muchas metas, y una de las más importantes que llevo en mente conmigo tiene que ver con el día que te empecé a amar desde el fondo de mi corazón. Claro que cumpliré todas, pero no soy perfecto para poder hacerlo todo a la perfección; pero sí soy alguien apasionado y esmerado cuando de verdad quiero conseguir algo y tengo prioridades que me hacen olvidarme de todo lo demás.

El caso más grande es el querer hacerte feliz, mi vida. Quiero todo contigo, y espero que esta pequeña carta, con palabras que luego no digo, sea de tu agrado o no sea muy rara. Te amo mucho, mi amor, y ya sabes que de mis metas más grandes eres tú, guapa.

Te amo, te adoro, te aprecio, me encantas, me fascinas, me cautivas, me impresionas, me apasionas, me enamoras, me gustas, te quiero, me enloqueces, te necesito, me tienes, me completas… eso y millones de cosas más.

Toma en cuenta que mi amor hacia ti es incondicional, pero puedo decirte varias razones por las cuales te amo de igual manera.`,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 4 ----------------
    {
      titulo: "¡Felices 10 meses, mi amorcito! 💗",
      carta: null,
      regalo: "Elige un cosito de Sephora 🛍️",
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 5 ----------------
    {
      titulo: "Préstame un oído, oiga ahh JOJOJO",
      carta: `Hoy toca hablarte un ratito, mi amor. Ponte los cascos, guapa.`,
      foto: null,
      pieDeFoto: null,
      audio: "audios/dia05.mp3",
    },

    // ---------------- Día 6 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Un heladito 🍦",
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 7 ----------------
    {
      titulo: "Un recuerdito para ti 📸",
      fotoArriba: true,
      carta: `Me encanta esta foto y es de mis favoritas porque fue la primera foto que nos tomamos juntitos, ahí en paseo. JAJAJA, fue gracioso porque como que siempre quiero tomarme fotos contigo, pero me da pena pedírtelo, y eso que todavía ehhh, mala mía.

Pero me puse muy feliz cuando la tomamos, y fue mi primer fondo de pantalla, que jamás quité en un montón de tiempo, hasta cambiarlo a otro donde estábamos nosotros jijiji.

Te amo mucho y espero tengamos muchas fotos con muchísimos recuerdos más que quisiera pasar junto a ti ❤️🐧`,
      foto: "fotos/dia07.jpg",
      pieDeFoto: "Nuestra primera foto juntos ❤️",
      audio: null,
    },

    // ---------------- Día 8 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Unas buenas peelers ✨",
      escogidoPorMi: true,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 9 ----------------
    {
      titulo: "El pingüino de la reta 🐧🏀",
      poema: true,
      carta: `La primera vez que te vi
fue jugando en una reta,
y desde ese día, la neta,
ya no supe ni de mí.

Tirabas de tres acá bien acá,
repartíamos el queso bien pro,
y mi corazón, sin pensarlo más,
encestó y ahí se quedó.

Y yo, pingüino medio chueco,
sin saber ni qué decir,
me quedé ahí todo quieto,
pensando: "a esa la quiero pa' mí".

Dicen que así ligan los pingüinos:
le regalan a su pingüina una piedrita;
yo cambié pases y caminos
pa' llegar contigo, mi pibblecita.

Entre miles de pingüinos gritando
o en una reta llena de ruido,
tu voz la encuentro aunque esté helando,
porque es mi sonido favorito.

Y cuando el frío se ponga pesado,
hacemos bolita como ellos:
yo a tu ladito, bien acurrucado,
como pingüinos, pero más bellos.

Porque un pingüino, cuando ama,
regresa siempre con su compañera;
y yo, desde aquella reta, sin drama,
sin pedros te escojo la vida entera.

Así que ya sabes, mi vida bonita:
este pingüino es nomás tuyo,
con todo y su balón y su piedrita,
y un amor que por nada sustituyo.`,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 10 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Unas poderosas calcetitas 🧦",
      escogidoPorMi: true,
      notaRegalo: "Para tus patitas de pingüino. Estas las escogí yo, así que nada de cambios, guapa 🐧",
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 11 ----------------
    {
      titulo: "Otra canción para ti 🎶",
      carta: `Esta te la dedico a ti, mi vidita, porque para nosotros no hay distancia que le gane a nuestro amor ❤️`,
      cancion: "https://youtu.be/Ayuc2P3j6JE",
      tituloCancion: "1004 Kilómetros · Junior H",
      notaCancion: `Aunque estuvieras a 1004 kilómetros, yo me los echo todos con tal de verte aunque sea un ratito. Porque quiero quedarme contigo de aquí hasta el fin y jamás soltarme de ti ❤️

Así que ya sabes: donde estés, ahí llego. A huevo, mi pa 💨🐧`,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 12 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Sorpresa misteriosa de la sorpresa 🤫",
      escogidoPorMi: true,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 13 ----------------
    {
      titulo: "Mi foto favorita 🐉",
      fotoArriba: true,
      carta: `Esta es mi foto favorita de nosotros: nuestro intento de cosplay de Astrid e Hipo JAJAJA. Quedamos bien acá, ¿o no?

La neta no sabría explicarte por qué es mi favorita, solo sé que, como siempre, sales muy bonita, pero ahí te sentí más preciosa que nunca, mi amor.

Para tener poco tiempo para el disfraz, la verdad la rifamos muy bien, amor. Sí o sí, el siguiente año, con tiempo, seremos los más proooos. Te amoooo muchísimo, mi vikinga ❤️🐉🐧`,
      foto: "fotos/dia13.jpg",
      pieDeFoto: "Nuestro intento de Astrid e Hipo 🐉",
      audio: null,
    },

    // ---------------- Día 14 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Un blush, el que tú quieras 💄",
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 15 ----------------
    {
      titulo: "Un edit para ti 🎬",
      carta: `Te dejo un edit bien bacano de yo estando con mi negraaa 🎉👻`,
      video: "videos/dia15.mp4",
      portadaVideo: "videos/dia15.jpg",
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 16 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Unos poderosos guantes 🧤",
      escogidoPorMi: true,
      notaRegalo: "Para que no pases heladio. Estos los escogí yo y ya te están esperando 🥶",
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 17 ----------------
    {
      titulo: "ICE BLUE 🧊",
      fotoArriba: true,
      carta: `Pibbla, sé que no nos hemos visto durante muchísimo tiempo, y neta lo que más quiero es poder verte y recordar lo buenos y pros que somos con nuestros ice blue 🧊

Quiero poder ver tus ojitos en 4K, de cerquita y no nomás por la pantalla del cel. Espero que podamos vernos lo más pronto posible para poder abrazarte bien fuerte y estar contigo, aunque sea un ratito.

Porque aunque hablemos siempre y estemos en contacto todo el día, siento que me haces falta: necesito verte y estar cerca de ti. Los mensajes y las llamadas están bien bonitos, pero nada le gana a tenerte enfrente.

Pero que te quede claro: jamás dejaré de amarte a pesar de las circunstancias, y siempre te voy a apoyar en todo, mi amor. La distancia es de ratito; lo nuestro no.

Así que aguántame tantito, que ya falta menos. Te amo muchísimo, mi ice blue ❤️🧊🐧`,
      foto: "fotos/dia17.jpg",
      pieDeFoto: "Los más pros con nuestros ice blue 🧊",
      audio: null,
    },

    // ---------------- Día 18 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Un slimesote 🫧",
      escogidoPorMi: true,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 19 ----------------
    {
      titulo: "Y otra más, ¿por qué no, mi amor? 🎧",
      carta: `Te dedico esta canción, mi amor, porque así me tienes 😘`,
      cancion: "https://youtu.be/-6_HDXEhNO0",
      tituloCancion: "Desvelado · Bobby Pulido",
      notaCancion: `Pude escoger cualquier otra que nos queda, pero por estas fechas me desvelaba pensando en lo bonito que fue poder encontrar a alguien tan maravillosa como tú, mi amor. Me tienes bien desvelado, mi pibblecita, y ni me quejo 😴💗🐧`,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 20 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Una bufanda pro 🧣",
      escogidoPorMi: true,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 21 ----------------
    {
      titulo: "Mi foto favorita del mundo ❤️🐧",
      fotoArriba: true,
      carta: `Claro que tengo varias fotos favoritas de nosotros, pero esta es otro pedooo. Esta no es mi favorita nuestra, es mi foto favorita en general, de todo toño JAJAJA.

Supongo que es por el hecho de que en ella está la persona que más amo en el mundo, la cual eres tú, mi amor, mi vida, mi pibblita bonita.

Y encima sales con un cachito de nuestro ecosistema pingüinal, como le dijiste JAJAJA. Ahí estás con los penpens, con Prius y con Pendy, y no sé, siento que es algo bien bonito de ver, porque me imagino que los estoy viendo a todos juntos, junto a los que tengo acá 👻

Cada vez que la veo me pongo feliz, neta. Sales bien bonita, con tu sonrisita y abrazando a todos como si los estuvieras cuidando como la pingüina mayor.

Sabes que te amo infinitamente, pues que no se te olvide nunca, mi amor ❤️🐧`,
      foto: "fotos/dia21.jpg",
      pieDeFoto: "Mi pingüina mayor y nuestro ecosistema pingüinal 🐧",
      audio: null,
    },

    // ---------------- Día 22 ----------------
    {
      titulo: "¡Te ganaste un regalito! 🎁",
      carta: null,
      regalo: "Un cosito de elf del color que quieras 💖",
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 23 ----------------
    {
      titulo: "Mi última palabra de adviento ❄️",
      abreDia: 24, // se abre junto con el 24
      especial: true,
      cartaFinal: true,
      parte: "Parte 1 de 2",
      // Notita que sale en la portada el 23 (cuando todavía no se puede abrir)
      notaEspera: "Lo siento, amor, hoy no podrás abrir el 23 porque lo combiné con el final jijija. Te amo. Ten paciencia, pibbla 🐧❤️",
      escena: {
        // Lo que dicen los pingüinos cuando los toca: [lo que digo yo, lo que respondes tú]
        frases: [
          ["Es la última carta, mi amor 🥹", "🥺"],
          ["Feliz Navidad, guapa 🎄", "🎄✨"],
          ["Ya te extrañaba muchísimo", "🫂"],
          ["Primer adviento juntos 🐧", "💗"],
          ["Eres la mejor del mundo", "🙈"],
          ["Te amo, mi pibblita ❤️", "❤️"]
        ]
      },
      recuerdos: "Nuestro diciembre en fotitos 📸",
      // Foto del 22 que sale sin revelar: hay que sacudirla (tocarla) como polaroid.
      // Va justo después del párrafo 3 (el de que me encantó pasar el día juntos).
      fotoRevelar: {
        src: "fotos/22-diciembre.jpg",
        despuesDelParrafo: 3,
        pie: "22 de diciembre 🐧❤️",
        instruccion: "Esta foto todavía no se revela… sacúdela como mi corazón cuando me abrazas JAJAJA, me pashe 📸",
        pista: "(tócala para sacudirla)",
        pasos: ["Sigue sacudiendo… 📸", "Ya se ve algo 👀", "¡Una más, mi amor!"],
        nota: "Nuestra foto favorita del 22, o eso diría yo jejeje. Ahí estamos los dos bajo el cielo de noche. Tú guapísima, como siempre, y yo bien sonriendo de tenerte a mi ladito ❤️🐧"
      },
      cinta: "✨ Última carta del adviento ✨",
      insignia: "Feliz Navidad, guapa 🎄",
      carta: `Quedó bueno mi título, ¿no, amor? JAJAJA.

Bueno, ya siguiendo: me encantó poder hacerte este detalle, aunque sea digital. Espero que te haya gustado todo lo que hice junto con los regalitos, aunque todavía falta lo que puedes canjear tú, ehhh, mi amor 😏😉. Solo que sí, te adelanté el penpen por prevención JAJAJA. Espero que te haya gustado todo.

La neta ya extrañaba muchísimo verte y estar contigo, y me encantó pasar el día juntos. Fue de esos días que se pasan volando y que quisiera repetir una y otra vez. Después de tanto tiempo, tenerte enfrente, abrazarte y ver tus ojitos de cerquita fue lo mejor del mundo.

Te amo, mi vida, y te deseo una súper feliz Navidad, guapa. Que todo te salga súper bien. La neta te pediría a ti de regalo de Navidad, pero no debo ser tan avaricioso, porque imagínate: luego dirán que por qué no estuviste en Navidad, pero pues ya sabes, gajes del oficio JAJAJA.

Esperaré con ansias verte de nuevo antes de que acabe el año, pero mientras tanto te digo que me encantó lo que hiciste por mí. Es lo mejor que he podido recibir; me encantó como no tienes idea. Eres la mejor del mundo, mi amor.

Gracias por acompañarme todo este diciembre, aunque haya sido de lejitos y solo hayamos podido vernos una vez. Ese único día valió por todo el mes, neta. Este fue nuestro primer adviento y ojalá sea el primero de muchos más, mi pibblita, y que en los que vienen te pueda ver muchas más veces.

Te amo ❤️🐧`,
      foto: null,
      pieDeFoto: null,
      audio: null,
    },

    // ---------------- Día 24 · EL GRAN FINAL ----------------
    // Este día se abre con una caja que hay que tocar 3 veces y explota.
    {
      titulo: "El gran final 🎄",
      granFinal: true,
      parte: "Parte 2 de 2",
      // Si toca la 24 antes de abrir la 23
      avisoParte1: [
        "Epaa, ¿a dónde tan rápido? 👀 Primero abre la 23 💌",
        "Irala, adelantándose como siempre JAJAJA. Primero tu carta, la 23 💌",
        "💌 Primero tu última carta (la 23), mi amor… luego tu regalo 🎁"
      ],
      avisoListo: "🎁 ¡Listo, mi amor! Ya puedes abrir la parte 2 (la 24)",
      cinta: "🎄 Gran final del adviento 🎄",
      insignia: "24 de 24 · ¡Lo abriste todo! ⭐",
      carta: `Y así llegamos al último día, mi amor 🥹

Gracias por abrir cada casillita que hice para ti, amor, aunque seguro intentaste adelantarte JAJAJA. Aquí va tu último regalito y algo que tenía que quedar dicho y hecho, oficialmente.`,

      etiquetaRegalo: "🏆 Tu último regalito",
      regalo: "Un penpensito 🐧",
      regaloExtra: "(adelantado jejeje)",
      selloRegalo: "Entregado ✔",
      escogidoPorMi: true,
      detalleRegalo: "Tu Penpen Claus, añadido a la familia pingüinal 👻🔥",
      pieRegalo: "Ya está a tu cuidado, mi amor. Cuídalo bien ",
      notaRegalo: "Ya sé que ya lo tienes, pero cuenta igual, ¿eh? Era tu regalo del 24 y te lo adelanté por prevención JAJAJA 🐧",

      // Lo que dice el Penpen Claus cuando lo toca
      frasesPenpen: [
        "¡Jo, jo, jo! 🎅",
        "¡Hola, mamá! 🐧",
        "Ya soy parte de la familia pingüinal 👻🔥",
        "Prometo portarme bien… creo JAJAJA",
        "Piru dice que te ama muchísimo 💗",
        "¿Me das un abrazo? 🫂"
      ],

      // Atrás de la tarjeta del regalo
      adopcion: {
        titulo: "📄 Certificado de adopción",
        filas: [
          ["Nombre", "Penpen Claus 🎅"],
          ["Especie", "Pingüino navideño"],
          ["Mamá", "Chismily 💗"],
          ["Familia", "Los penpens, Prius y Pendy"],
          ["Llegada", "Adelantado, por prevención JAJAJA"],
          ["Cuidados", "Muchos abrazos diarios"]
        ],
        sello: "Adoptado ✔",
        pista: "(toca la tarjeta para voltearla 🔄)"
      },

      declaracion: {
        titulo: "📜 Declaración oficial",
        subtitulo: "Con validez en todo el Polo Sur 🐧",
        intro: "Por medio de la presente, yo, Piru, declaro oficialmente ante todos los pingüinos del mundo:",
        puntos: [
          "Que te amo muchísimo más, de aquí hasta el fin de eggs 🥚",
          "Que eres mi persona favorita del mundo mundial, por todos los pibbles como el del 22 JAJAJA.",
          "Que aunque estemos lejitos, siempre voy a estar para ti y te voy a apoyar en todo.",
          "Que me tienes bien desvelado, mi pibblecita, y jamás me quejaría 😴"
        ],
        cierre: "Y que conste: no hay cambios ni devoluciones, guapa. Ya eres mi pingüina para toda la vida 🐧❤️",
        firma: "Firma del pingüino enamorado",
        // Espacio para que ella también firme con el dedo
        firmaElla: {
          placeholder: "Firma aquí con tu dedito ✍️",
          etiqueta: "Firma de la pingüina (tú)",
          sello: "Aceptada ✔",
          aceptada: "Declaración aceptada por ambas partes 😏❤️",
          pista: "📸 Mándame captura cuando la firmes"
        },
        testigos: "los penpens, Prius y Pendy 🐧🐧🐊"
      },

      teAmo: "TE AMO",
      subTeAmo: "¡Feliz Navidad, mi amor! 🎄",
      foto: null,
      pieDeFoto: null,
      audio: null,
    }
  ]
};
