# Lúcida · Entrenamiento mental en castellano

App móvil (PWA) de entrenamiento cognitivo: una sesión diaria de 3 juegos, elegidos según las habilidades
que quieres mejorar, con dificultad adaptativa, racha de días y estadísticas de progreso.

## Habilidades y juegos
| Habilidad | Juegos |
|---|---|
| Escritura | **Lupa ortográfica** (b/v, h, g/j, tildes) · **Tiempo verbal** (conjugación y subjuntivo) |
| Vocabulario | **Eco** (sinónimos) · **La intrusa** (palabra que no encaja) |
| Lectura | **Lectura atenta** (comprensión de textos) |
| Matemáticas | **Cálculo relámpago** (operaciones mentales) · **Rebajas** (porcentajes, descuentos, propinas) |
| Memoria | **Constelación** (memoria visoespacial) |
| Atención | **Tinta engañosa** (control de la interferencia color/palabra) |

Cada juego tiene 10 niveles: 3 aciertos seguidos suben de nivel, un fallo lo baja. La siguiente partida
empieza cerca del nivel que alcanzaste. Cada habilidad tiene una puntuación de 0 a 1000 y el **Índice Lúcida**
es su media.

## Cómo usarla
Es HTML/CSS/JS sin dependencias ni compilación. Sírvela con cualquier servidor estático:

```bash
cd lucida && python3 -m http.server 8000
```

y abre `http://localhost:8000` en el móvil (misma red Wi-Fi, usando la IP del ordenador). Para tenerla como
app: en iPhone, Safari → Compartir → «Añadir a pantalla de inicio»; en Android, Chrome → «Instalar aplicación».
Funciona sin conexión y los datos se guardan solo en el dispositivo (`localStorage`).

Para publicarla gratis, activa GitHub Pages en el repositorio y abre `/lucida/`.

## Ampliar contenido
Todo el contenido está en `js/data.js` (palabras, frases, textos) y los juegos en `js/games.js`.
