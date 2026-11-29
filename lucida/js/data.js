// Contenido de los juegos (todo en castellano). Cada lista se puede ampliar libremente.

export const ORTOGRAFIA = [
  // [correcta, incorrecta, nivel 1-3]
  ["hierba", "hierva", 1], ["vaca", "baca", 1], ["hacer", "aser", 1], ["huevo", "güevo", 1],
  ["bicicleta", "vicicleta", 1], ["avión", "abión", 1], ["joven", "jóven", 1], ["examen", "exámen", 1],
  ["hoy", "oy", 1], ["llave", "yave", 1], ["girasol", "jirasol", 1], ["cabeza", "cabesa", 1],
  ["iba", "iva", 1], ["había", "abía", 1], ["vivir", "bivir", 1], ["zanahoria", "zanaoria", 1],
  ["exhausto", "exausto", 2], ["absorber", "absorver", 2], ["deshacer", "desacer", 2],
  ["vergüenza", "verguenza", 2], ["hipótesis", "hipótesís", 2], ["boina", "boína", 2],
  ["prohibir", "proibir", 2], ["espontáneo", "expontáneo", 2], ["excéntrico", "escéntrico", 2],
  ["subrayar", "subrallar", 2], ["exuberante", "exhuberante", 2], ["cohete", "cohéte", 2],
  ["adecuar", "adequar", 2], ["inherente", "inerente", 2], ["vislumbrar", "bislumbrar", 2],
  ["enhebrar", "enebrar", 2], ["herbívoro", "herbíboro", 2], ["acerbo (áspero)", "acervo (áspero)", 3],
  ["ahínco", "ahinco", 3], ["transgredir", "trasgredir", 3], ["exorbitante", "exhorbitante", 3],
  ["desahuciar", "desauciar", 3], ["cónyuge", "cónyugue", 3], ["idiosincrasia", "idiosincracia", 3],
  ["parafernalia", "parafernália", 3], ["onomatopeya", "onomatopella", 3],
  ["absceso", "abceso", 3], ["vahído", "vaído", 3], ["bohemio", "boemio", 3], ["ahuyentar", "ayuyentar", 3],
  ["exhortar", "exortar", 3], ["subsidio", "subsídio", 3], ["avezado", "abezado", 3], ["hendidura", "endidura", 3],
];

export const CONJUGACION = [
  // [frase con ___, correcta, [distractores], nivel]
  ["Si yo ___ más tiempo, viajaría por todo el mundo.", "tuviera", ["tendría", "tengo", "tuve"], 1],
  ["Ayer nosotros ___ al cine con mis primos.", "fuimos", ["íbamos", "iremos", "vamos"], 1],
  ["Espero que tú ___ un buen día.", "tengas", ["tienes", "tendrás", "tuvieras"], 1],
  ["Cuando ___ mayor, seré astronauta.", "sea", ["seré", "soy", "fuera"], 1],
  ["Ellos ya ___ la cena cuando llegamos.", "habían preparado", ["han preparado", "prepararon", "preparan"], 1],
  ["Mañana ___ sol por la tarde.", "hará", ["hizo", "hacía", "haga"], 1],
  ["Me pidió que le ___ la sal.", "pasara", ["paso", "pasaré", "pase"], 2],
  ["No creo que ___ tan difícil como dicen.", "sea", ["es", "será", "era"], 2],
  ["Si me lo hubieras dicho, te ___ ayudado.", "habría", ["había", "hubiera sido", "habré"], 2],
  ["Busco a alguien que ___ hablar japonés.", "sepa", ["sabe", "sabrá", "supo"], 2],
  ["Es importante que vosotros ___ a tiempo.", "lleguéis", ["llegáis", "llegaréis", "llegasteis"], 2],
  ["Cuando era niño, ___ en el pueblo todos los veranos.", "veraneaba", ["veraneé", "veranearé", "veranee"], 2],
  ["___ (vosotros) la puerta al salir, por favor.", "Cerrad", ["Cerrar", "Cerráis", "Cierren"], 2],
  ["Ojalá ___ venido a la fiesta.", "hubieras", ["habías", "has", "habrías"], 3],
  ["Aunque ___ mucho, no conseguirá el puesto.", "estudie", ["estudiará", "estudió", "estudiaría"], 3],
  ["Le ___ (yo, satisfacer) mucho tu respuesta.", "satisface", ["satisfaz", "satisfacía", "satisfació"], 3],
  ["Si ___ (nosotros, caber) todos, iríamos en un coche.", "cupiéramos", ["cabiéramos", "cabríamos", "cupimos"], 3],
  ["Ellos ___ (prever) el problema con antelación.", "previeron", ["prevenieron", "preveyeron", "previnieron"], 3],
  ["No ___ (tú, andar) descalzo por la casa.", "andes", ["anduvieras", "andas", "andarás"], 3],
  ["El juez ___ (contradecir) al testigo ayer.", "contradijo", ["contradició", "contradecí", "contradiría"], 3],
];

export const SINONIMOS = [
  // [palabra, sinónimo, [distractores], nivel]
  ["rápido", "veloz", ["lento", "torpe", "pesado"], 1], ["feliz", "contento", ["triste", "cansado", "enfadado"], 1],
  ["hablar", "conversar", ["callar", "escuchar", "dormir"], 1], ["comenzar", "empezar", ["terminar", "parar", "seguir"], 1],
  ["bonito", "hermoso", ["feo", "grande", "raro"], 1], ["antiguo", "viejo", ["nuevo", "moderno", "breve"], 1],
  ["listo", "inteligente", ["necio", "lento", "callado"], 1], ["mirar", "observar", ["ignorar", "oír", "tocar"], 1],
  ["efímero", "pasajero", ["eterno", "sólido", "amplio"], 2], ["perspicaz", "agudo", ["torpe", "ingenuo", "lento"], 2],
  ["diáfano", "transparente", ["opaco", "oscuro", "denso"], 2], ["afable", "amable", ["huraño", "severo", "frío"], 2],
  ["exiguo", "escaso", ["abundante", "enorme", "rico"], 2], ["obstinado", "terco", ["dócil", "flexible", "tímido"], 2],
  ["lacónico", "conciso", ["prolijo", "verboso", "ambiguo"], 2], ["sosegado", "tranquilo", ["inquieto", "agitado", "nervioso"], 2],
  ["inefable", "indescriptible", ["vulgar", "obvio", "explicable"], 3], ["prístino", "original", ["corrupto", "moderno", "copiado"], 3],
  ["acendrado", "puro", ["impuro", "mezclado", "turbio"], 3], ["pusilánime", "cobarde", ["valiente", "osado", "audaz"], 3],
  ["conspicuo", "ilustre", ["anónimo", "oculto", "humilde"], 3], ["ubérrimo", "fértil", ["árido", "estéril", "yermo"], 3],
  ["abstruso", "incomprensible", ["claro", "sencillo", "llano"], 3], ["ominoso", "abominable", ["loable", "dichoso", "grato"], 3],
  ["fútil", "insignificante", ["crucial", "vital", "valioso"], 2], ["locuaz", "hablador", ["callado", "reservado", "parco"], 2],
  ["procaz", "desvergonzado", ["recatado", "decoroso", "pudoroso"], 3], ["ecuánime", "imparcial", ["parcial", "injusto", "sesgado"], 3],
];

export const INTRUSA = [
  // [grupo de 3 relacionados, intrusa, nivel]
  [["manzana", "pera", "plátano"], "zanahoria", 1], [["perro", "gato", "conejo"], "águila", 1],
  [["rojo", "azul", "verde"], "redondo", 1], [["lunes", "martes", "jueves"], "enero", 1],
  [["guitarra", "violín", "arpa"], "tambor", 2], [["Madrid", "Lisboa", "Roma"], "Barcelona", 2],
  [["ballena", "delfín", "foca"], "tiburón", 2], [["soneto", "romance", "décima"], "novela", 2],
  [["tomate", "pepino", "calabacín"], "patata", 2], [["Mercurio", "Venus", "Marte"], "Luna", 2],
  [["cobre", "hierro", "oro"], "diamante", 2], [["Cervantes", "Quevedo", "Góngora"], "Picasso", 2],
  [["átomo", "molécula", "electrón"], "célula", 3], [["sustantivo", "adjetivo", "verbo"], "sílaba", 3],
  [["metáfora", "hipérbole", "símil"], "diptongo", 3], [["Velázquez", "Goya", "Murillo"], "Falla", 3],
  [["fémur", "tibia", "húmero"], "tráquea", 3], [["dodecaedro", "cubo", "tetraedro"], "círculo", 3],
  [["Ebro", "Tajo", "Duero"], "Sena", 3], [["alegría", "tristeza", "ira"], "hambre", 3],
];

export const LECTURAS = [
  {
    nivel: 1,
    texto: "Marta salió de casa a las ocho. Como llovía, volvió a por el paraguas y perdió el autobús de las ocho y cuarto. Llegó a la oficina veinte minutos tarde, pero su jefe también se había retrasado por el tráfico.",
    preguntas: [
      ["¿Por qué perdió Marta el autobús?", "Volvió a por el paraguas", ["Se quedó dormida", "Había tráfico", "El autobús no pasó"]],
      ["¿Qué le pasó al jefe?", "También llegó tarde", ["Se enfadó con Marta", "No fue a trabajar", "Llegó antes que nadie"]],
    ],
  },
  {
    nivel: 1,
    texto: "En el mercado del pueblo, los martes se venden frutas y verduras; los jueves, ropa y calzado. El sábado se celebra un mercadillo de antigüedades que atrae a visitantes de toda la comarca.",
    preguntas: [
      ["¿Qué día se puede comprar calzado?", "El jueves", ["El martes", "El sábado", "El domingo"]],
      ["¿Qué atrae a gente de fuera?", "El mercadillo de antigüedades", ["Las verduras", "La ropa", "Las fiestas"]],
    ],
  },
  {
    nivel: 2,
    texto: "Las abejas no solo producen miel: polinizan alrededor de un tercio de los cultivos que consumimos. Su declive, causado por pesticidas, parásitos y pérdida de hábitat, preocupa a los agricultores, que ya alquilan colmenas para asegurar sus cosechas.",
    preguntas: [
      ["Según el texto, ¿cuál es la función más importante de las abejas?", "Polinizar cultivos", ["Producir miel", "Eliminar parásitos", "Controlar plagas"]],
      ["¿Qué hacen algunos agricultores ante el problema?", "Alquilar colmenas", ["Usar más pesticidas", "Cambiar de cultivo", "Criar parásitos"]],
    ],
  },
  {
    nivel: 2,
    texto: "El café llegó a Europa en el siglo XVII a través de Venecia. Al principio, algunos religiosos lo consideraron una bebida sospechosa, pero su popularidad creció tan rápido que las cafeterías se convirtieron en centros de debate político y comercial.",
    preguntas: [
      ["¿Por dónde entró el café en Europa?", "Venecia", ["Lisboa", "Londres", "Sevilla"]],
      ["¿Qué papel acabaron teniendo las cafeterías?", "Lugares de debate", ["Templos religiosos", "Mercados de esclavos", "Escuelas"]],
    ],
  },
  {
    nivel: 3,
    texto: "La paradoja del ahorro sostiene que, si todos los hogares deciden ahorrar más a la vez durante una recesión, la demanda agregada cae, las empresas venden menos y despiden trabajadores; al final, la renta total disminuye y el ahorro conjunto puede no aumentar.",
    preguntas: [
      ["¿Qué afirma la paradoja?", "El ahorro colectivo puede reducir la renta total", ["Ahorrar siempre es perjudicial", "Las empresas deben ahorrar más", "La recesión aumenta el ahorro"]],
      ["¿Qué eslabón conecta el ahorro con los despidos?", "La caída de la demanda", ["La subida de impuestos", "La inflación", "Los tipos de interés"]],
    ],
  },
  {
    nivel: 3,
    texto: "Aunque solemos pensar que la memoria funciona como una grabación, cada vez que recordamos algo lo reconstruimos. Por eso los recuerdos pueden modificarse con el tiempo e incluso incorporar detalles que nunca ocurrieron, sin que la persona sea consciente de ello.",
    preguntas: [
      ["¿Qué idea rebate el texto?", "Que la memoria sea una grabación fiel", ["Que olvidemos con la edad", "Que los recuerdos sean falsos siempre", "Que se pueda entrenar"]],
      ["¿Por qué pueden cambiar los recuerdos?", "Porque se reconstruyen al evocarlos", ["Por falta de sueño", "Porque se borran", "Porque mentimos"]],
    ],
  },
];

export const COLORES = [
  { nombre: "ROJO", css: "#E5484D" },
  { nombre: "AZUL", css: "#3E63DD" },
  { nombre: "VERDE", css: "#30A46C" },
  { nombre: "AMARILLO", css: "#E2A300" },
  { nombre: "MORADO", css: "#8E4EC6" },
];
