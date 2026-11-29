import { JUEGOS, HABILIDADES, juegoPorId, barajar, elegir, azar } from "./games.js";

// ======================= ESTADO =======================
const CLAVE = "lucida.v1";
const estadoInicial = () => ({
  perfil: null, // { nombre, enfoque: [habilidades] }
  habilidades: {}, // habilidad -> puntuación 0..1000
  records: {}, // juego -> mejores puntos
  niveles: {}, // juego -> nivel de inicio la próxima vez
  historial: [], // { fecha, juego, puntos, precision, nivel }
  sesiones: {}, // fecha -> { juegos: [], hechos: [] }
  ajustes: { sonido: true, vibracion: true },
});
let E = cargar();
function cargar() {
  try { return { ...estadoInicial(), ...JSON.parse(localStorage.getItem(CLAVE)) }; }
  catch { return estadoInicial(); }
}
const guardar = () => localStorage.setItem(CLAVE, JSON.stringify(E));

// ======================= FECHAS =======================
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const DIAS_CORTOS = ["L", "M", "X", "J", "V", "S", "D"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const claveFecha = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const haceDias = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const diasEntrenados = () => new Set(E.historial.map((h) => h.fecha));
function rachaActual() {
  const dias = diasEntrenados();
  let n = 0, i = dias.has(claveFecha()) ? 0 : 1;
  while (dias.has(claveFecha(haceDias(i)))) { n++; i++; }
  return n;
}
function mejorRacha() {
  const dias = [...diasEntrenados()].sort();
  let mejor = 0, act = 0, prev = null;
  for (const d of dias) {
    const t = new Date(d + "T12:00");
    act = prev && (t - prev) / 864e5 < 1.5 ? act + 1 : 1;
    mejor = Math.max(mejor, act); prev = t;
  }
  return mejor;
}

// ======================= SESIÓN DIARIA =======================
function sesionDeHoy() {
  const hoy = claveFecha();
  if (!E.sesiones[hoy]) {
    const enfoque = E.perfil?.enfoque?.length ? E.perfil.enfoque : Object.keys(HABILIDADES);
    // Bolsa ponderada: las habilidades elegidas pesan el triple
    const bolsa = Object.keys(HABILIDADES).flatMap((h) => Array(enfoque.includes(h) ? 3 : 1).fill(h));
    const elegidas = [];
    while (elegidas.length < 3) {
      const h = elegir(bolsa);
      if (!elegidas.includes(h)) elegidas.push(h);
    }
    const ayer = E.sesiones[claveFecha(haceDias(1))]?.juegos || [];
    const juegos = elegidas.map((h) => {
      const cand = JUEGOS.filter((j) => j.habilidad === h);
      return (cand.find((j) => !ayer.includes(j.id) && Math.random() < 0.6) || elegir(cand)).id;
    });
    E.sesiones[hoy] = { juegos, hechos: [] };
    guardar();
  }
  return E.sesiones[hoy];
}

const indiceGlobal = () => {
  const v = Object.values(E.habilidades);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0;
};
const rango = (p) =>
  p >= 850 ? "Experto" : p >= 650 ? "Avanzado" : p >= 450 ? "Competente" : p >= 250 ? "En progreso" : p > 0 ? "Iniciado" : "Sin datos";

// ======================= UTILIDADES DE INTERFAZ =======================
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function glifo(h, tam = 44) {
  const H = HABILIDADES[h];
  return `<span class="glifo" style="--c:${H.color};--t:${tam}px">${H.glifo}</span>`;
}

let ctxAudio;
function sonar(ok) {
  if (E.ajustes.vibracion && navigator.vibrate) navigator.vibrate(ok ? 12 : [30, 40, 30]);
  if (!E.ajustes.sonido) return;
  try {
    ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
    o.type = "sine";
    o.frequency.value = ok ? 880 : 220;
    if (ok) o.frequency.exponentialRampToValueAtTime(1320, ctxAudio.currentTime + 0.08);
    g.gain.setValueAtTime(0.12, ctxAudio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctxAudio.currentTime + (ok ? 0.18 : 0.3));
    o.connect(g).connect(ctxAudio.destination);
    o.start(); o.stop(ctxAudio.currentTime + 0.3);
  } catch {}
}

// ======================= NAVEGACIÓN =======================
let pestana = "hoy";
function render() {
  if (!E.perfil) return renderBienvenida();
  const vistas = { hoy: vistaHoy, juegos: vistaJuegos, progreso: vistaProgreso, ajustes: vistaAjustes };
  app.innerHTML = `
    <main class="pantalla" id="pantalla">${vistas[pestana]()}</main>
    <nav class="tabs">
      ${[["hoy", "Hoy", icoHoy], ["juegos", "Juegos", icoJuegos], ["progreso", "Progreso", icoProgreso], ["ajustes", "Ajustes", icoAjustes]]
        .map(([id, txt, ico]) => `<button class="tab ${pestana === id ? "activa" : ""}" data-tab="${id}">${ico}<span>${txt}</span></button>`)
        .join("")}
    </nav>`;
}
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const icoHoy = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>');
const icoJuegos = svg('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>');
const icoProgreso = svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>');
const icoAjustes = svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>');
const icoLlama = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 3.5 5 5.5 5 10.5A5 5 0 0 1 12 18a5 5 0 0 1-5-5.5c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9z"/></svg>`;
const icoCheck = svg('<path d="M5 12l5 5L20 7"/>');

// ======================= BIENVENIDA =======================
function renderBienvenida() {
  const sel = new Set(["escritura", "matematicas", "memoria"]);
  app.innerHTML = `
    <div class="bienvenida">
      <div class="logo">Lúcida<span>.</span></div>
      <p class="lema">Unos minutos al día para escribir mejor, calcular más rápido y recordar más.</p>
      <label class="campo"><span>¿Cómo te llamas?</span><input id="nombre" maxlength="24" placeholder="Tu nombre" autocomplete="given-name"></label>
      <p class="etiqueta">¿Qué quieres mejorar? <small>(elige al menos una)</small></p>
      <div class="chips">${Object.entries(HABILIDADES)
        .map(([id, h]) => `<button class="chip ${sel.has(id) ? "sel" : ""}" data-chip="${id}" style="--c:${h.color}">${h.glifo}&nbsp; ${h.nombre}</button>`)
        .join("")}</div>
      <button class="boton primario grande" id="empezar">Empezar a entrenar</button>
    </div>`;
  app.querySelectorAll("[data-chip]").forEach((b) =>
    b.addEventListener("click", () => {
      const id = b.dataset.chip;
      sel.has(id) ? sel.delete(id) : sel.add(id);
      b.classList.toggle("sel");
    })
  );
  $("#empezar").addEventListener("click", () => {
    if (!sel.size) return alert("Elige al menos una habilidad.");
    E.perfil = { nombre: $("#nombre").value.trim() || "", enfoque: [...sel] };
    guardar(); render();
  });
}

// ======================= HOY =======================
function saludo() {
  const h = new Date().getHours();
  const n = E.perfil.nombre ? `, ${esc(E.perfil.nombre)}` : "";
  return (h < 6 ? "Buenas noches" : h < 14 ? "Buenos días" : h < 21 ? "Buenas tardes" : "Buenas noches") + n;
}
function vistaHoy() {
  const s = sesionDeHoy();
  const d = new Date();
  const completa = s.hechos.length >= s.juegos.length;
  const siguiente = s.juegos.find((id) => !s.hechos.includes(id));
  const racha = rachaActual();
  const semana = semanaActual();
  return `
    <header class="cabecera">
      <div>
        <div class="fecha">${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}</div>
        <h1>${saludo()}</h1>
      </div>
      <div class="racha ${racha ? "on" : ""}" title="Días seguidos entrenando">${icoLlama}<b>${racha}</b></div>
    </header>

    <section class="tarjeta sesion">
      <div class="sesion-tit">
        <h2>${completa ? "Sesión completada" : "Tu entrenamiento de hoy"}</h2>
        <span class="progreso-txt">${s.hechos.length}/${s.juegos.length}</span>
      </div>
      <div class="barra"><i style="width:${(s.hechos.length / s.juegos.length) * 100}%"></i></div>
      <ol class="lista-sesion">
        ${s.juegos.map((id, i) => {
          const j = juegoPorId(id), hecho = s.hechos.includes(id);
          return `<li class="${hecho ? "hecho" : id === siguiente ? "siguiente" : ""}" data-jugar="${id}">
            ${glifo(j.habilidad)}
            <div class="txt"><b>${j.nombre}</b><small>${HABILIDADES[j.habilidad].nombre}</small></div>
            <span class="estado">${hecho ? icoCheck : i + 1}</span>
          </li>`;
        }).join("")}
      </ol>
      ${completa
        ? `<p class="felicidades">¡Bien hecho! Vuelve mañana para mantener la racha. Mientras, puedes jugar libremente en <a href="#" data-tab="juegos">Juegos</a>.</p>`
        : `<button class="boton primario grande" data-jugar="${siguiente}" data-sesion="1">${s.hechos.length ? "Continuar" : "Empezar"}</button>`}
    </section>

    <section class="tarjeta">
      <h3 class="mini">Esta semana</h3>
      <div class="semana">${semana}</div>
    </section>

    <section class="tarjeta indice" data-tab="progreso">
      <div>
        <h3 class="mini">Índice Lúcida</h3>
        <div class="num-grande">${indiceGlobal() || "—"}</div>
        <small>${rango(indiceGlobal())}</small>
      </div>
      <div class="mini-barras">${Object.entries(HABILIDADES)
        .map(([id, h]) => `<i style="--c:${h.color};height:${Math.max(6, (E.habilidades[id] || 0) / 10)}%"></i>`).join("")}</div>
    </section>`;
}
function semanaActual() {
  const dias = diasEntrenados();
  const hoy = new Date();
  const lunes = new Date(hoy); lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
  return DIAS_CORTOS.map((l, i) => {
    const d = new Date(lunes); d.setDate(lunes.getDate() + i);
    const k = claveFecha(d);
    const cls = dias.has(k) ? "si" : k === claveFecha() ? "hoy" : d > hoy ? "futuro" : "";
    return `<div class="dia ${cls}"><span>${l}</span><i>${dias.has(k) ? icoCheck : d.getDate()}</i></div>`;
  }).join("");
}

// ======================= JUEGOS =======================
function vistaJuegos() {
  return `
    <header class="cabecera"><h1>Juegos</h1></header>
    ${Object.entries(HABILIDADES).map(([hid, h]) => `
      <section class="grupo">
        <h3 class="mini" style="color:${h.color}">${h.nombre}</h3>
        <div class="rejilla">
          ${JUEGOS.filter((j) => j.habilidad === hid).map((j) => `
            <button class="tarjeta-juego" data-intro="${j.id}" style="--c:${h.color}">
              ${glifo(hid, 52)}
              <b>${j.nombre}</b>
              <small>${E.records[j.id] ? `Récord ${E.records[j.id]}` : "Sin jugar"}</small>
            </button>`).join("")}
        </div>
      </section>`).join("")}`;
}
function abrirIntro(id, deSesion = false) {
  const j = juegoPorId(id), h = HABILIDADES[j.habilidad];
  const capa = document.createElement("div");
  capa.className = "hoja-fondo";
  capa.innerHTML = `
    <div class="hoja" style="--c:${h.color}">
      <div class="asa"></div>
      ${glifo(j.habilidad, 72)}
      <h2>${j.nombre}</h2>
      <div class="pill" style="--c:${h.color}">${h.nombre}</div>
      <p>${j.descripcion}</p>
      <div class="datos">
        <div><small>Duración</small><b>${j.duracion} s</b></div>
        <div><small>Récord</small><b>${E.records[j.id] || "—"}</b></div>
        <div><small>Nivel</small><b>${E.niveles[j.id] || 1}</b></div>
      </div>
      <button class="boton primario grande" id="ya">Jugar</button>
    </div>`;
  document.body.appendChild(capa);
  requestAnimationFrame(() => capa.classList.add("visible"));
  const cerrar = () => { capa.classList.remove("visible"); setTimeout(() => capa.remove(), 250); };
  capa.addEventListener("click", (e) => { if (e.target === capa) cerrar(); });
  $("#ya", capa).addEventListener("click", () => { cerrar(); jugar(id, deSesion); });
}

// ======================= PROGRESO =======================
function vistaProgreso() {
  const total = E.historial.length;
  const dias = diasEntrenados();
  const ultimos = Array.from({ length: 35 }, (_, i) => claveFecha(haceDias(34 - i)));
  return `
    <header class="cabecera"><h1>Progreso</h1></header>
    <section class="tarjeta indice-grande">
      <h3 class="mini">Índice Lúcida</h3>
      <div class="num-enorme">${indiceGlobal() || "—"}</div>
      <div class="pill neutra">${rango(indiceGlobal())}</div>
      <p class="nota">Media de tus habilidades, de 0 a 1000. Sube cuando aciertas en niveles altos.</p>
    </section>
    <section class="tarjeta">
      <h3 class="mini">Habilidades</h3>
      ${Object.entries(HABILIDADES).map(([id, h]) => {
        const v = Math.round(E.habilidades[id] || 0);
        return `<div class="hab">
          ${glifo(id, 36)}
          <div class="hab-cuerpo">
            <div class="hab-fila"><b>${h.nombre}</b><span>${v || "—"}</span></div>
            <div class="barra" style="--c:${h.color}"><i style="width:${v / 10}%"></i></div>
            <small>${rango(v)}</small>
          </div>
        </div>`;
      }).join("")}
    </section>
    <section class="tarjeta">
      <h3 class="mini">Últimas 5 semanas</h3>
      <div class="calor">${ultimos.map((k) => `<i class="${dias.has(k) ? "si" : ""} ${k === claveFecha() ? "hoy" : ""}" title="${k}"></i>`).join("")}</div>
    </section>
    <section class="estadisticas">
      <div class="tarjeta"><small>Racha actual</small><b>${rachaActual()}</b></div>
      <div class="tarjeta"><small>Mejor racha</small><b>${mejorRacha()}</b></div>
      <div class="tarjeta"><small>Días</small><b>${dias.size}</b></div>
      <div class="tarjeta"><small>Partidas</small><b>${total}</b></div>
    </section>
    ${total ? `<section class="tarjeta">
      <h3 class="mini">Últimas partidas</h3>
      <ul class="historial">${E.historial.slice(-8).reverse().map((p) => {
        const j = juegoPorId(p.juego);
        return j ? `<li>${glifo(j.habilidad, 30)}<span>${j.nombre}</span><small>${Math.round(p.precision * 100)}%</small><b>${p.puntos}</b></li>` : "";
      }).join("")}</ul>
    </section>` : ""}`;
}

// ======================= AJUSTES =======================
function vistaAjustes() {
  return `
    <header class="cabecera"><h1>Ajustes</h1></header>
    <section class="tarjeta ajustes">
      <label class="campo"><span>Nombre</span><input id="aj-nombre" value="${esc(E.perfil.nombre)}" maxlength="24"></label>
      <p class="etiqueta">Habilidades prioritarias</p>
      <div class="chips">${Object.entries(HABILIDADES)
        .map(([id, h]) => `<button class="chip ${E.perfil.enfoque.includes(id) ? "sel" : ""}" data-enfoque="${id}" style="--c:${h.color}">${h.glifo}&nbsp; ${h.nombre}</button>`)
        .join("")}</div>
      <small class="nota">Se aplicará a partir de la sesión de mañana.</small>
    </section>
    <section class="tarjeta ajustes">
      <label class="interruptor"><span>Sonidos</span><input type="checkbox" data-ajuste="sonido" ${E.ajustes.sonido ? "checked" : ""}><i></i></label>
      <label class="interruptor"><span>Vibración</span><input type="checkbox" data-ajuste="vibracion" ${E.ajustes.vibracion ? "checked" : ""}><i></i></label>
    </section>
    <section class="tarjeta ajustes">
      <button class="boton peligro" id="borrar">Borrar todos mis datos</button>
      <small class="nota">Tus datos se guardan solo en este dispositivo.</small>
    </section>
    <p class="pie">Lúcida · v1.0</p>`;
}

// ======================= EVENTOS GLOBALES =======================
app.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tab],[data-jugar],[data-intro],[data-enfoque],#borrar");
  if (!t) return;
  if (t.dataset.tab) { e.preventDefault(); pestana = t.dataset.tab; render(); window.scrollTo(0, 0); return; }
  if (t.dataset.jugar) return abrirIntro(t.dataset.jugar, true);
  if (t.dataset.intro) {
    const s = sesionDeHoy();
    return abrirIntro(t.dataset.intro, s.juegos.includes(t.dataset.intro) && !s.hechos.includes(t.dataset.intro));
  }
  if (t.dataset.enfoque) {
    const id = t.dataset.enfoque, enf = E.perfil.enfoque;
    if (enf.includes(id)) { if (enf.length > 1) enf.splice(enf.indexOf(id), 1); else return; }
    else enf.push(id);
    t.classList.toggle("sel"); guardar(); return;
  }
  if (t.id === "borrar" && confirm("¿Seguro? Se perderá todo tu progreso.")) {
    localStorage.removeItem(CLAVE); E = estadoInicial(); pestana = "hoy"; render();
  }
});
app.addEventListener("change", (e) => {
  if (e.target.dataset.ajuste) { E.ajustes[e.target.dataset.ajuste] = e.target.checked; guardar(); }
  if (e.target.id === "aj-nombre") { E.perfil.nombre = e.target.value.trim(); guardar(); }
});

// ======================= MOTOR DE JUEGO =======================
function jugar(id, deSesion) {
  const j = juegoPorId(id), h = HABILIDADES[j.habilidad];
  const capa = document.createElement("div");
  capa.className = "juego";
  capa.style.setProperty("--c", h.color);
  capa.innerHTML = `
    <div class="juego-top">
      <button class="cerrar" aria-label="Salir">${svg('<path d="M18 6L6 18M6 6l12 12"/>')}</button>
      <div class="tiempo"><i></i></div>
      <div class="marcador"><small>Nivel <b class="nv">1</b></small><b class="pts">0</b></div>
    </div>
    <div class="juego-cuerpo"><div class="cuenta">3</div></div>`;
  document.body.appendChild(capa);
  document.body.classList.add("jugando");

  const cuerpo = $(".juego-cuerpo", capa);
  const barraT = $(".tiempo i", capa);
  const P = { nivel: E.niveles[id] || 1, aciertos: 0, fallos: 0, racha: 0, puntos: 0, maxNivel: E.niveles[id] || 1, sumaNiveles: 0, fin: false };
  let restante = j.duracion * 1000, ultimo = null, raf, pausado = true;

  const actualizarMarcador = () => { $(".nv", capa).textContent = P.nivel; $(".pts", capa).textContent = P.puntos; };
  actualizarMarcador();

  function tic(t) {
    if (P.fin) return;
    if (ultimo !== null && !pausado) restante -= t - ultimo;
    ultimo = t;
    barraT.style.width = `${Math.max(0, restante / (j.duracion * 1000)) * 100}%`;
    barraT.classList.toggle("urgente", restante < 10000);
    if (restante <= 0) return terminar();
    raf = requestAnimationFrame(tic);
  }

  function registrar(ok, base) {
    P.sumaNiveles += P.nivel;
    if (ok) {
      P.aciertos++; P.racha++; P.puntos += base;
      if (P.racha >= (j.tipo === "memoria" ? 1 : 3)) { P.nivel = Math.min(10, P.nivel + 1); P.racha = 0; }
    } else {
      P.fallos++; P.racha = 0; P.nivel = Math.max(1, P.nivel - 1);
    }
    P.maxNivel = Math.max(P.maxNivel, P.nivel);
    sonar(ok);
    actualizarMarcador();
    if (ok) { const m = $(".pts", capa); m.classList.remove("pop"); void m.offsetWidth; m.classList.add("pop"); }
  }

  // ---- juegos de opciones ----
  const estadoJuego = {};
  function rondaOpciones() {
    if (P.fin) return;
    const q = j.generar(P.nivel, estadoJuego);
    const inicio = performance.now();
    cuerpo.innerHTML = `
      <div class="enunciado ${q.enunciadoGrande ? "grande" : ""}">${q.enunciado}</div>
      <div class="opciones ${q.columnas === 1 || q.opciones.length === 2 ? "una" : ""} ${q.opcionesNeutras ? "neutras" : ""}">
        ${q.opciones.map((o, i) => `<button class="opcion" data-i="${i}">${o}</button>`).join("")}
      </div>`;
    cuerpo.querySelectorAll(".opcion").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.parentElement.classList.contains("bloq")) return;
        b.parentElement.classList.add("bloq");
        const i = +b.dataset.i, ok = i === q.correcta;
        const rapidez = performance.now() - inicio;
        b.classList.add(ok ? "ok" : "ko");
        if (!ok) cuerpo.querySelectorAll(".opcion")[q.correcta].classList.add("ok");
        registrar(ok, 10 * P.nivel + (rapidez < 2500 && !q.sinPresionTiempo ? 5 * P.nivel : 0));
        setTimeout(rondaOpciones, ok ? 380 : 900);
      })
    );
  }

  // ---- juego de memoria ----
  function rondaMemoria() {
    if (P.fin) return;
    const { lado, encendidas, mostrar } = j.configurar(P.nivel);
    const objetivo = new Set(barajar([...Array(lado * lado).keys()]).slice(0, encendidas));
    const tocadas = new Set();
    cuerpo.innerHTML = `
      <div class="enunciado"><div class="sub">Memoriza ${encendidas} casillas</div></div>
      <div class="malla" style="--n:${lado}">${[...Array(lado * lado).keys()].map((i) => `<button class="celda ${objetivo.has(i) ? "luz" : ""}" data-i="${i}"></button>`).join("")}</div>`;
    const malla = $(".malla", cuerpo);
    malla.classList.add("bloq");
    pausado = true;
    setTimeout(() => {
      if (P.fin) return;
      malla.querySelectorAll(".luz").forEach((c) => c.classList.remove("luz"));
      $(".sub", cuerpo).textContent = "Ahora tócalas";
      malla.classList.remove("bloq");
      pausado = false;
    }, mostrar);
    malla.addEventListener("click", (e) => {
      const c = e.target.closest(".celda");
      if (!c || malla.classList.contains("bloq")) return;
      const i = +c.dataset.i;
      if (tocadas.has(i)) return;
      tocadas.add(i);
      if (objetivo.has(i)) {
        c.classList.add("ok");
        if ([...objetivo].every((x) => tocadas.has(x))) {
          malla.classList.add("bloq");
          registrar(true, 15 * encendidas * Math.ceil(P.nivel / 2));
          setTimeout(rondaMemoria, 600);
        }
      } else {
        c.classList.add("ko");
        malla.classList.add("bloq");
        malla.querySelectorAll(".celda").forEach((el, k) => { if (objetivo.has(k) && !tocadas.has(k)) el.classList.add("faltaba"); });
        registrar(false, 0);
        setTimeout(rondaMemoria, 1200);
      }
    });
  }

  // ---- cuenta atrás e inicio ----
  let n = 3;
  const cuenta = $(".cuenta", cuerpo);
  const intervalo = setInterval(() => {
    n--;
    if (n > 0) { cuenta.textContent = n; return; }
    clearInterval(intervalo);
    if (P.fin) return;
    pausado = false;
    raf = requestAnimationFrame(tic);
    j.tipo === "memoria" ? rondaMemoria() : rondaOpciones();
  }, 700);

  $(".cerrar", capa).addEventListener("click", () => {
    if (P.aciertos + P.fallos > 0 && !confirm("¿Salir? Perderás esta partida.")) return;
    P.fin = true; clearInterval(intervalo); cancelAnimationFrame(raf); salir();
  });
  function salir() { capa.remove(); document.body.classList.remove("jugando"); render(); }

  function terminar() {
    P.fin = true; cancelAnimationFrame(raf);
    const intentos = P.aciertos + P.fallos;
    const precision = intentos ? P.aciertos / intentos : 0;
    const record = P.puntos > (E.records[id] || 0) && P.puntos > 0;
    const antes = Math.round(E.habilidades[j.habilidad] || 0);
    if (intentos) {
      const nivelMedio = P.sumaNiveles / intentos;
      const rendimiento = Math.min(1000, nivelMedio * 85 + precision * 150);
      const prev = E.habilidades[j.habilidad];
      E.habilidades[j.habilidad] = prev == null ? rendimiento : prev * 0.75 + rendimiento * 0.25;
      if (record) E.records[id] = P.puntos;
      E.niveles[id] = Math.max(1, P.maxNivel - 2);
      E.historial.push({ fecha: claveFecha(), juego: id, puntos: P.puntos, precision, nivel: P.maxNivel });
      if (E.historial.length > 2000) E.historial.splice(0, E.historial.length - 2000);
      const s = sesionDeHoy();
      if (s.juegos.includes(id) && !s.hechos.includes(id)) s.hechos.push(id);
      guardar();
    }
    const despues = Math.round(E.habilidades[j.habilidad] || 0);
    const s = sesionDeHoy();
    const siguiente = deSesion ? s.juegos.find((x) => !s.hechos.includes(x)) : null;
    const delta = despues - antes;
    const mensaje = !intentos ? "¡No has respondido nada!" : precision >= 0.9 ? "¡Impecable!" : precision >= 0.7 ? "¡Muy bien!" : precision >= 0.5 ? "Buen trabajo" : "Sigue practicando";
    cuerpo.innerHTML = `
      <div class="resultado">
        <div class="res-msg">${mensaje}</div>
        ${record ? `<div class="pill record">Nuevo récord</div>` : ""}
        <div class="res-pts"><b>${P.puntos}</b><small>puntos</small></div>
        <div class="datos">
          <div><small>Precisión</small><b>${Math.round(precision * 100)}%</b></div>
          <div><small>Aciertos</small><b>${P.aciertos}/${intentos}</b></div>
          <div><small>Nivel máx.</small><b>${P.maxNivel}</b></div>
        </div>
        <div class="res-hab">
          ${glifo(j.habilidad, 36)}
          <div><small>${h.nombre}</small><b>${despues}</b> ${intentos && antes ? `<span class="${delta >= 0 ? "sube" : "baja"}">${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta)}</span>` : ""}</div>
        </div>
        <button class="boton primario grande" id="seguir">${siguiente ? "Siguiente juego" : deSesion && intentos ? "Terminar sesión" : "Continuar"}</button>
        <button class="boton texto" id="otra">Jugar otra vez</button>
      </div>`;
    $(".tiempo", capa).style.visibility = "hidden";
    if (s.hechos.length === s.juegos.length && deSesion && intentos) confeti(capa);
    $("#seguir", capa).addEventListener("click", () => {
      capa.remove(); document.body.classList.remove("jugando");
      if (siguiente) { render(); abrirIntro(siguiente, true); } else render();
    });
    $("#otra", capa).addEventListener("click", () => { capa.remove(); jugar(id, false); });
  }
}

function confeti(cont) {
  const colores = Object.values(HABILIDADES).map((h) => h.color);
  for (let i = 0; i < 60; i++) {
    const p = document.createElement("i");
    p.className = "confeti";
    p.style.cssText = `left:${azar(100)}%;background:${elegir(colores)};animation-delay:${Math.random() * 0.5}s;animation-duration:${1.6 + Math.random()}s;transform:rotate(${azar(360)}deg)`;
    cont.appendChild(p);
    setTimeout(() => p.remove(), 3200);
  }
}

render();
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
