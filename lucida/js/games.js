import { ORTOGRAFIA, CONJUGACION, SINONIMOS, INTRUSA, LECTURAS, COLORES } from "./data.js";

export const HABILIDADES = {
  escritura:   { nombre: "Escritura",    color: "#D9653B", glifo: "Ñ" },
  vocabulario: { nombre: "Vocabulario",  color: "#2F7D6D", glifo: "Aa" },
  lectura:     { nombre: "Lectura",      color: "#3D5A98", glifo: "¶" },
  matematicas: { nombre: "Matemáticas",  color: "#B8860B", glifo: "÷" },
  memoria:     { nombre: "Memoria",      color: "#8A4F9E", glifo: "◫" },
  atencion:    { nombre: "Atención",     color: "#C2416B", glifo: "◎" },
};

// ---------- utilidades ----------
export const azar = (n) => Math.floor(Math.random() * n);
export const elegir = (arr) => arr[azar(arr.length)];
export function barajar(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Nivel 1-10 del jugador -> nivel de contenido 1-3
const tramo = (nivel) => (nivel <= 3 ? 1 : nivel <= 7 ? 2 : 3);
const porTramo = (lista, nivel, idx) => {
  const t = tramo(nivel);
  const filtrada = lista.filter((x) => x[idx] <= t && x[idx] >= t - 1);
  return filtrada.length ? filtrada : lista;
};
// Evita repetir los últimos elementos mostrados
function sinRepetir(estado, clave, lista) {
  estado[clave] = estado[clave] || [];
  const usados = estado[clave];
  let candidatos = lista.filter((x) => !usados.includes(x));
  if (!candidatos.length) { usados.length = 0; candidatos = lista; }
  const x = elegir(candidatos);
  usados.push(x);
  return x;
}
function pregunta(enunciado, correcta, distractores, extra = {}) {
  const opciones = barajar([correcta, ...distractores]);
  return { enunciado, opciones, correcta: opciones.indexOf(correcta), ...extra };
}
function distractoresNumericos(n, cuantos = 3) {
  const set = new Set();
  const paso = Math.max(1, Math.round(Math.abs(n) * 0.1));
  const deltas = barajar([1, -1, 2, -2, 10, -10, paso, -paso, paso * 2, -paso * 2]);
  for (const d of deltas) {
    const v = n + d;
    if (v !== n && v >= 0) set.add(v);
    if (set.size >= cuantos) break;
  }
  while (set.size < cuantos) set.add(n + set.size + 3);
  return [...set];
}
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ",").replace(/,?0+$/, ""));

// ---------- juegos ----------
export const JUEGOS = [
  {
    id: "ortografia",
    nombre: "Lupa ortográfica",
    habilidad: "escritura",
    descripcion: "Toca la palabra bien escrita. Ojo con la b/v, la h, la g/j y las tildes.",
    duracion: 60,
    generar(nivel, estado) {
      const [bien, mal] = sinRepetir(estado, "o", porTramo(ORTOGRAFIA, nivel, 2));
      return pregunta("¿Cuál está bien escrita?", bien, [mal], { columnas: 1 });
    },
  },
  {
    id: "conjugacion",
    nombre: "Tiempo verbal",
    habilidad: "escritura",
    descripcion: "Completa la frase con la forma verbal correcta.",
    duracion: 75,
    generar(nivel, estado) {
      const [frase, ok, malas] = sinRepetir(estado, "c", porTramo(CONJUGACION, nivel, 3));
      return pregunta(frase.replace("___", '<span class="hueco">_____</span>'), ok, malas, { columnas: 1, enunciadoGrande: true });
    },
  },
  {
    id: "sinonimos",
    nombre: "Eco",
    habilidad: "vocabulario",
    descripcion: "Encuentra el sinónimo de la palabra que aparece.",
    duracion: 60,
    generar(nivel, estado) {
      const [p, s, ds] = sinRepetir(estado, "s", porTramo(SINONIMOS, nivel, 3));
      return pregunta(`<div class="palabra-foco">${p}</div><div class="sub">significa lo mismo que…</div>`, s, ds);
    },
  },
  {
    id: "intrusa",
    nombre: "La intrusa",
    habilidad: "vocabulario",
    descripcion: "Tres palabras comparten algo. Toca la que no encaja.",
    duracion: 60,
    generar(nivel, estado) {
      const [grupo, intrusa] = sinRepetir(estado, "i", porTramo(INTRUSA, nivel, 2));
      return pregunta("¿Cuál no pertenece al grupo?", intrusa, grupo);
    },
  },
  {
    id: "lectura",
    nombre: "Lectura atenta",
    habilidad: "lectura",
    descripcion: "Lee el texto con calma y responde a las preguntas de comprensión.",
    duracion: 150,
    generar(nivel, estado) {
      estado.cola = estado.cola || [];
      if (!estado.cola.length) {
        const t = tramo(nivel);
        const cand = LECTURAS.filter((l) => l.nivel === t);
        const l = sinRepetir(estado, "l", cand.length ? cand : LECTURAS);
        estado.cola = l.preguntas.map((p) => ({ texto: l.texto, p }));
      }
      const { texto, p } = estado.cola.shift();
      const [q, ok, malas] = p;
      return pregunta(`<p class="pasaje">${texto}</p><p class="q">${q}</p>`, ok, malas, { columnas: 1, sinPresionTiempo: true });
    },
  },
  {
    id: "calculo",
    nombre: "Cálculo relámpago",
    habilidad: "matematicas",
    descripcion: "Resuelve operaciones de cabeza lo más rápido que puedas.",
    duracion: 60,
    generar(nivel) {
      let a, b, op, r;
      const n = (min, max) => min + azar(max - min + 1);
      const tipo = nivel <= 2 ? elegir(["+", "−"]) : nivel <= 4 ? elegir(["+", "−", "×"]) : elegir(["+", "−", "×", "÷"]);
      const g = Math.min(nivel, 10);
      if (tipo === "+") { a = n(2, 8 * g + 5); b = n(2, 8 * g + 5); r = a + b; }
      if (tipo === "−") { a = n(5, 10 * g + 10); b = n(1, a); r = a - b; }
      if (tipo === "×") { a = n(2, Math.min(3 + g, 15)); b = n(2, Math.min(4 + g, 12)); r = a * b; }
      if (tipo === "÷") { b = n(2, Math.min(3 + g, 12)); r = n(2, Math.min(3 + g, 12)); a = b * r; }
      op = tipo;
      return pregunta(`<div class="operacion">${a} ${op} ${b}</div>`, String(r), distractoresNumericos(r).map(String));
    },
  },
  {
    id: "porcentajes",
    nombre: "Rebajas",
    habilidad: "matematicas",
    descripcion: "Calcula descuentos, propinas y porcentajes de la vida cotidiana.",
    duracion: 75,
    generar(nivel) {
      const t = tramo(nivel);
      const pcts = t === 1 ? [10, 50, 25] : t === 2 ? [10, 20, 25, 50, 75, 5] : [15, 30, 35, 12, 40, 60, 5];
      const pct = elegir(pcts);
      const base = t === 1 ? elegir([20, 40, 60, 80, 100, 200]) : t === 2 ? 10 * (2 + azar(19)) : 5 * (4 + azar(60));
      const tipo = elegir(t === 1 ? ["de"] : ["de", "desc", "propina"]);
      const val = (base * pct) / 100;
      let enunciado, r;
      if (tipo === "de") { enunciado = `¿Cuánto es el <b>${pct}%</b> de <b>${base}</b>?`; r = val; }
      if (tipo === "desc") { enunciado = `Algo cuesta <b>${base} €</b> con un <b>${pct}%</b> de descuento. ¿Precio final?`; r = base - val; }
      if (tipo === "propina") { enunciado = `Cuenta de <b>${base} €</b> + <b>${pct}%</b> de propina. ¿Total?`; r = base + val; }
      const ds = distractoresNumericos(r).map((x) => fmt(x) + (tipo === "de" ? "" : " €"));
      return pregunta(`<div class="enunciado-medio">${enunciado}</div>`, fmt(r) + (tipo === "de" ? "" : " €"), ds);
    },
  },
  {
    id: "colores",
    nombre: "Tinta engañosa",
    habilidad: "atencion",
    descripcion: "Fíjate en lo que te pide cada ronda: el COLOR de la tinta o la PALABRA escrita.",
    duracion: 60,
    generar(nivel) {
      const usados = COLORES.slice(0, nivel <= 3 ? 3 : nivel <= 6 ? 4 : 5);
      const palabra = elegir(usados);
      const tinta = Math.random() < 0.8 ? elegir(usados.filter((c) => c !== palabra)) : palabra;
      const pideTinta = nivel < 5 ? true : Math.random() < 0.6;
      const ok = pideTinta ? tinta.nombre : palabra.nombre;
      const instr = pideTinta ? "¿De qué <b>color</b> está la tinta?" : "¿Qué <b>palabra</b> pone?";
      const ds = barajar(usados.map((c) => c.nombre).filter((n) => n !== ok)).slice(0, 3);
      return pregunta(
        `<div class="sub">${instr}</div><div class="stroop" style="color:${tinta.css}">${palabra.nombre}</div>`,
        ok, ds, { opcionesNeutras: true }
      );
    },
  },
  {
    id: "memoria",
    nombre: "Constelación",
    habilidad: "memoria",
    descripcion: "Unas casillas se iluminan un instante. Recuerda cuáles eran y tócalas.",
    duracion: 90,
    tipo: "memoria",
    configurar(nivel) {
      const lado = nivel <= 2 ? 3 : nivel <= 6 ? 4 : 5;
      const encendidas = Math.min(2 + nivel, lado * lado - 2);
      return { lado, encendidas, mostrar: Math.max(900, 1700 - nivel * 60) };
    },
  },
];

export const juegoPorId = (id) => JUEGOS.find((j) => j.id === id);
