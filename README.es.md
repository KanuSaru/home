# Kanu

[English](README.md) · Español

El sitio personal de Erick Donado (Kanu): **[erickdonado.com](https://erickdonado.com)**.
Investigación, notas, una ruta gratuita para aprender machine learning, un libro de visitas,
un diario con candado y dibujos en píxeles de 1 bit que hace el navegador. En inglés, y en
español bajo `/es/`.

Es un sitio de [Next.js](https://nextjs.org) exportado como archivos estáticos y publicado
con GitHub Pages. No tiene servidor propio.

## Cómo funciona

- **Las páginas** se generan antes: `next build` escribe cada página como un archivo HTML en
  `out/`, y GitHub Pages sirve esa carpeta. Cada página existe dos veces, `/work/` en inglés
  y `/es/work/` en español; el selector de idioma pasa de una a otra y recuerda la elección
  del visitante. En la primera visita sigue el primer idioma del navegador que sea español o
  inglés, y si no hay ninguno, inglés; los rastreadores se quedan en la dirección.
- **Los widgets en vivo** (lo que estoy escuchando, mi estado en Discord, el clima, los
  visitantes, el ánimo) los llena el navegador del visitante con APIs públicas: ListenBrainz
  (con portadas de álbum del Cover Art Archive y de iTunes), Lanyard, Open-Meteo, GoatCounter
  e imood. Ninguna necesita una clave secreta.
- **El libro de visitas** es la única parte con servidor: un pequeño Cloudflare Worker con
  una base de datos D1, de [leave-a-mark](https://github.com/KanuSaru/leave-a-mark). Vive en
  su propio repo, con su propia configuración y sus secretos.
- **Los dibujos** (la luna, el lirio, la Steam Deck, el visualizador de música) los hace el
  código en píxeles encendidos o apagados, con una cuadrícula de Bayer de 4×4. No hay
  archivos de imagen.

La compilación tiene cuatro pasos (`npm run build`):

1. `scripts/feeds.mjs` escribe los feeds RSS, con las fórmulas en MathML. Una figura
   interactiva se vuelve un enlace a la nota con la pregunta que responde.
2. `scripts/og.mjs` dibuja las imágenes de vista previa de los enlaces en `public/og/`: una
   por página y por nota, y una cuadrada para la miniatura en los resultados de Google.
   Necesita internet para las fuentes; sin internet el sitio compila igual, solo que sin
   ellas.
3. `next build` escribe las páginas.
4. `scripts/html-lang.mjs` marca cada página bajo `out/es/` como español (`lang="es"`).

## Correrlo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # el sitio completo, en out/
npm run lint     # ESLint: los pull requests tienen que pasarlo
npm run og       # solo las imágenes de vista previa
npm run feeds    # solo los feeds RSS
npm run check:figures   # cada nota en un navegador: ver abajo
```

Node 26, la misma versión que usa el despliegue: si compila en tu computador, compila allá.

## Cambiar cosas

Casi todo el texto está en `content/`, siempre en pares `{ en, es }`, así que cambiar las
palabras nunca obliga a tocar un componente.

### Todas las páginas

- **Cabecera, lista de páginas, pie de página:** `components/Shell.tsx`. La línea bajo
  "Kanu" es `epigraph` en `content/site.ts`.
- **Registro de cambios:** agrega una entrada al principio de `content/updates.ts`. La barra
  lateral muestra las tres últimas; `/updates/` las muestra todas. Una entrada larga lleva
  además `short`, que la barra lateral muestra en lugar del texto completo.
- **Una página nueva** necesita un archivo en `app/<página>/` y otro en `app/es/<página>/`,
  y una entrada en `nav` en `content/site.ts`.
- **Estilos y colores:** `app/globals.css`, con los colores definidos al principio.

### Inicio

Los textos son `home` en `content/site.ts`; la página es `components/HomePage.tsx`. La foto
pegada con cinta es `public/avatar.jpg` (definida como `avatar` en `config`) y se muestra en
escala de grises. El lirio es `components/LilyScene.tsx`; la luna es el paquete
`dither-moon`.

### Yo

Los textos son `me` en `content/site.ts`. El panel **Mi compañera** muestra la Steam Deck,
dibujada por el paquete `dither-model` a partir de `public/models/steam-deck.json`. Ese
archivo es el CAD oficial de Valve, simplificado, bajo la licencia de Valve (CC BY-NC-SA
4.0, ver `public/models/README.md`): deja la línea de crédito bajo el panel. Para mostrar
otro STL: `npx dither-model cosa.stl -o public/models/cosa.json`.

### Trabajo

Los textos y los proyectos están en `content/work.ts`. Los botones de CV descargan los PDF
de `public/cv/`, generados por `scripts/cv.py` (Python y ReportLab; el texto está en el script
y su encabezado explica cómo correrlo). Deja los dos CV en dos páginas.
Mis publicaciones también van a los datos estructurados, desde `publications` en
`content/seo.ts`.

### Notas

Cada nota es un archivo Markdown en `content/notes/`, con su dirección y su idioma en el
nombre: `mi-nota.en.md`, `mi-nota.es.md`, o los dos. Se publica en `/notes/mi-nota/`, y las
tres más recientes aparecen en la página de inicio. Empieza el archivo así:

```
---
title: Mi nota
date: 2026-11-15
tags: machine learning, c
summary: Una o dos frases para la lista de notas.
description: Opcional, de 120 a 155 caracteres, para los resultados de búsqueda (por defecto, el summary).
series: Opcional, una serie de content/series.ts.
---
```

Después escribe normal: títulos con `##`, párrafos, listas con `-`, `**negrita**`,
`*cursiva*`, `` `código` ``, bloques de código con tres comillas invertidas,
`[enlaces](https://…)` e imágenes (ponlas en `public/notes/` y escribe
`![lo que muestra](/notes/dibujo.png)`).

- **Las fórmulas** van en LaTeX, y KaTeX las compone al compilar: `$x_i$` dentro de una
  frase, `$$ … $$` en su propia línea para una fórmula centrada.
- **Las tablas** son como en GitHub: una fila de encabezado, una fila `|---|---|` y luego una
  fila por línea. Una celda no puede tener un `|` propio, así que nada de `$|x|$` en una tabla.
- **Las figuras en vivo** van en una línea que empieza con `::`. Las de
  `components/NoteFigures.tsx`: `::moon`, `::moons`, `::ramp` y `::bayer`. Los diagramas de
  `components/LearnFigures.tsx`: `::loop`, `::projects`, `::karaoke`, `::houses`, `::trend`,
  `::compare` y `::landscape`. Las interactivas, con controles y botones, en
  `components/LlmFigures.tsx`: `::likelihood`, `::outliers`, `::softmax`, `::pipeline`,
  `::tokens`, `::attention`, `::sampling`, `::generate`, `::phases`, `::kvcache`, `::prefix`,
  `::quantize` y `::bandwidth`; en `components/MathsFigures.tsx`: `::minkowski`, `::dice`,
  `::unmix`, `::pcafit`, `::tangent`, `::stepsize` y `::valleys`; y en
  `components/DitherFigures.tsx`: `::dither` (al principio de cada archivo están sus opciones).
  Cada una acepta un `caption="…"` opcional, y sus textos siguen el idioma de la página. Los
  archivos interactivos solo los cargan las notas que los usan, así que una figura interactiva
  nueva necesita su nombre en las listas de `NoteFigures.tsx`, y su pregunta y sus experimentos
  en `content/experiments.ts`.
- **Las fuentes** son notas al pie: `[^llama]` después de la afirmación, y una línea
  `[^llama]: Meta, [The Llama 3 Herd of Models](https://…), tabla 3.` en cualquier parte del
  archivo. Se numeran en el orden en que se citan y salen bajo "Fuentes" al final.
- **Los términos** del glosario de Aprende ML son enlaces a `term:` más el nombre del término
  en inglés, en minúsculas y con guiones: `[caché KV](term:kv-cache)`. La nota muestra su
  definición al pasar el cursor o tocarlo, con un enlace a su módulo. Un término que no esté en
  `content/learn.ts` detiene el build.
- **Índice**: una nota con tres o más secciones además de Fuentes las lista todas bajo su
  título, cada `###` dentro de su `##`. La lista se abre y se cierra. En pantallas anchas una
  copia en la barra lateral, abierta al principio y también plegable, acompaña la lectura y
  marca la sección que está en pantalla. Cada título termina en un `#` que enlaza a él.
- **Comentarios**: cada nota termina con sus comentarios, del worker del libro de visitas
  ([leave-a-mark](https://github.com/KanuSaru/leave-a-mark)) con `notes/<dirección>` como
  hilo, así que se aprueban en la misma página de administración. Cargan cuando el lector se
  acerca al final.
- **Lectura**: con una nota abierta, el encabezado (y, en pantallas anchas, el EN / ES
  flotante cuando se va de la pantalla) deja alternar su texto entre sans, serif y mono, y
  el tema entre oscuro, papel y claro. La elección se guarda para todas las notas
  (`lib/reader.ts`) y se aplica antes de dibujar la página; el resto del sitio sigue oscuro.
- **Series**: las notas con el mismo `series:` van en orden de fecha. Cada una muestra "Parte 2
  de 3" bajo su título y todas las partes al final; las que aún no salen muestran su fecha, sin
  enlace.
- **Experimentos**: los pasos de "Prueba esto" de las figuras interactivas se guardan
  con el progreso de Aprende ML, que los cuenta junto a cada nota. Sus ids y casillas están en
  `content/experiments.ts`: agrega al final de una lista, nunca la reordenes.
- **Revisar las figuras**: `npm run check:figures` arranca `next dev` en el puerto 3123
  (`PORT=…` para otro, o `BASE_URL=…` para usar un servidor de desarrollo ya abierto) y abre
  cada nota, en los dos idiomas, con ancho de teléfono y de escritorio. Necesita el servidor de
  desarrollo porque las notas con fecha futura solo existen ahí. Falla si hay un error en la consola,
  una figura interactiva que no aparece, un experimento hecho al cargar o controles que se
  mueven mientras los usas. Necesita un Chromium: `npx playwright-core install chromium`, o
  cualquier otro indicado con `CHROME=/ruta/a/chrome`.
- Cada nota tiene un tiempo de lectura y, si tiene tres secciones o más, una lista de ellas
  al principio.

La `date` es también cuándo sale la nota. Hasta ese día, los builds la dejan por fuera en
todas partes: las listas, su página, el sitemap, los feeds y Aprende ML. `npm run dev` muestra
todas las notas, así que los borradores se pueden leer antes. El despliegue recompila cada
mañana (10:00 UTC, 5:00 en Barranquilla) para sacar la nota a la que le llegó su día, sin
necesidad de un push. GitHub pausa los workflows programados tras 60 días sin actividad en
el repo.

### Aprende ML

Toda la ruta son datos en `content/learn.ts`: fases, módulos, recursos con su nivel de
prioridad (1 esencial, 2 refuerzo, 3 para profundizar), autoevaluaciones y el glosario.
Actualiza `reviewed` ahí cuando la vuelvas a revisar. El progreso de cada visitante se queda
en su propio navegador, y el código de progreso le permite llevarlo a otro. El proyecto de
cada fase cuenta como un paso esencial.

El progreso se guarda por casilla (slot): el primer argumento de `r(…)` y el `n` de cada
autoevaluación. Una casilla le pertenece a su elemento para siempre, así que se pueden
reordenar sin problema. Uno nuevo toma el siguiente número sin usar; cuando quites uno,
agrega su número al `retired` del módulo (o al `retiredChecks` de la fase) para que nunca
se reutilice. Nunca cambies el `id` de una fase o un módulo. El build falla si dos elementos
comparten casilla.

Un módulo puede listar mis propias notas sobre su tema: `notes: ["direccion-de-la-nota"]`.
Aparecen entre sus términos y sus recursos, cuando llega la fecha de cada nota.

### Diario

La página muestra un sobre sellado con el acertijo escrito. Al resolverlo se rompe el sello
de cera y aparecen las entradas como cartas escritas a mano. Las entradas se sellan en tu
computador, y solo se publica el archivo sellado.

1. Escribe el acertijo en `content/journal.ts`, en inglés y en español.
2. Escribe una entrada como `journal/2026-10-28-lo-que-sea.md` (la fecha primero). La
   primera línea, `# Título`, es el título. Para los dos idiomas, escribe un par:
   `2026-10-31-primer-paso.es.md` y `2026-10-31-primer-paso.en.md`.
3. Corre `npm run journal:seal`. La primera vez pregunta qué respuestas abren el diario
   (varias, separadas por `|`); después pide una de ellas para abrirlo.
4. Haz commit y publica `content/journal.sealed.json`. La carpeta `journal/` está en
   `.gitignore`: consérvala, guarda una copia en privado y nunca la subas.

`npm run journal:unseal` vuelve a escribir todas las entradas en `journal/` si pierdes los
archivos; `npm run journal:answers` cambia las respuestas aceptadas.

Sin la respuesta, los visitantes pueden ver cuántas entradas hay y sus fechas. Los títulos y
el texto van cifrados (AES-GCM, con una clave derivada con PBKDF2), y la respuesta no se
guarda en ningún lado. Pero cualquiera puede copiar el archivo sellado y seguir probando sin
conexión, así que una respuesta corta puede caer ante una lista de palabras. No selles nada
que no soportarías que alguien leyera.

### Libro de visitas

Los mensajes los guarda el Worker de leave-a-mark. Su dirección y la clave **de sitio** de
Turnstile (pública) están en `config.guestbook` en `content/site.ts`. Los mensajes se
aprueban, se borran o se responden en `/admin` del Worker (la respuesta aparece bajo su
mensaje), y cuando alguien firma llegan un mensaje de
Discord y un correo. La configuración y los secretos del Worker viven en el repo de
leave-a-mark y en Cloudflare, nunca aquí. La página del libro de visitas también muestra el
botón de 88×31 (`public/button.gif`, con una versión fija `button.png`) y el código que otros
pueden copiar para enlazar al sitio.

### Widgets de la barra lateral

En computador los widgets son una columna a la derecha. En celulares y tabletas están en el
cajón **Menú**, que se desliza desde la derecha. El código está en `components/Widgets.tsx`
y `components/MusicPlayer.tsx`; su configuración, en `config` al principio de
`content/site.ts`:

- **Sonando** y **Música**: ListenBrainz (`listenbrainz`, el nombre de usuario). Su API es
  pública y no necesita clave. (Usaban Last.fm hasta diciembre de 2026, cuando Last.fm empezó
  a pedir Pro para leer su API.) La última canción se recuerda en el navegador del visitante
  y sigue en pantalla mientras ListenBrainz esté caído; "Sonando ahora mismo" solo aparece
  con una respuesta reciente. ListenBrainz calcula las canciones más escuchadas del mes más o
  menos una vez al día. La portada de Sonando viene del Cover Art Archive cuando
  ListenBrainz reconoció el álbum, y si no, de la búsqueda de iTunes (sin clave), que solo se acepta
  cuando el artista coincide. La canción que suena en el momento nunca está reconocida, así
  que su portada siempre viene de iTunes; cada búsqueda se recuerda en el navegador del
  visitante.
- **Música**: mientras `music.tracks` esté vacío, muestra mis cinco canciones más escuchadas
  del mes. Con canciones (mp3 o m4a en `public/music/`, listadas en `music.tracks`, cada una
  de menos de 100 MB), se convierte en el reproductor `dither-player`. Sube solo música que
  yo haya hecho o que pueda compartir.
- **En Discord**: Lanyard (`discordId`). Solo funciona mientras yo esté en el servidor de
  Discord de Lanyard.
- **Clima** y **Hora local**: Open-Meteo y el navegador (`place`).
- **Ánimo**: imood (`imood`). Se cambia en imood.com.
- **Visitantes**: GoatCounter (`goatcounter`). Su configuración debe permitir "visitor
  counts on your website", o el número no carga.

En computador, la barra de desplazamiento del navegador está oculta. Aparece una cuando el
mouse llega al borde derecho (`components/ScrollRail.tsx`).

## Publicación

Cada push a `main` corre `.github/workflows/deploy.yml`: compila el sitio, publica `out/` en
GitHub Pages y luego les avisa a Bing y a los demás buscadores de IndexNow qué páginas
existen (`scripts/indexnow.mjs`; el archivo de la clave en `public/` es público a
propósito). También corre cada mañana, para sacar las notas con fecha de ese día; esas
corridas solo le avisan a IndexNow cuando salió una nota.

- **El dominio**, erickdonado.com, está registrado en Cloudflare y configurado como dominio
  propio en Settings › Pages del repo. Sus registros DNS deben quedar en **DNS only** (nube
  gris) para que GitHub pueda mantener su certificado HTTPS. Los enlaces viejos bajo
  `kanusaru.github.io/home/` redirigen a la misma página en el dominio.
- **La dirección y la ruta base** las da GitHub durante la compilación, así que cambiar de
  dominio no requiere cambiar código.
- **El repo debe seguir siendo público** para usar GitHub Pages con una cuenta gratuita. Del
  diario solo se sube `content/journal.sealed.json`.
- **Los enlaces se revisan** el día 1 de cada mes con
  [still-breathing](https://github.com/KanuSaru/still-breathing)
  (`.github/workflows/links.yml`), que abre un issue si alguno dejó de funcionar. Para
  correrlo ya: Actions › Check links › Run workflow.

## Buscadores y asistentes de IA

Lo que leen está en `content/seo.ts`: el título y la descripción de cada página, escritos
para los resultados de búsqueda (títulos de 50 a 60 caracteres, primero las palabras que
se buscan y al final `| Erick Donado`, salvo en la página de inicio; una nota lo lleva solo
si aún cabe en 60; descripciones de 120 a 155 caracteres, lo importante
primero), los datos sobre mí para los datos
estructurados y mis perfiles en otros sitios. `lib/seo.tsx` los convierte en metadatos y
datos de schema.org. Cada compilación también escribe `sitemap.xml`, `robots.txt` y
`llms.txt`.

El sitio está en Google Search Console y en Bing Webmaster Tools, verificado por DNS en los
dos. Después de cambiar el texto de una página, pide su indexación en Search Console para
que la vuelvan a leer antes. El diario queda fuera de los resultados de búsqueda con
`noindex`.

## Mapa del código

- `app/`: una carpeta por página, en inglés, y otra vez bajo `app/es/`
- `content/`: todo el texto y la configuración (`site.ts`, `work.ts`, `learn.ts`, `seo.ts`,
  `updates.ts`, `journal.ts`, `notes/`)
- `components/Shell.tsx`: cabecera, selector de idioma, lista de páginas, barra lateral y
  cajón Menú, pie de página
- `components/HomePage.tsx`, `MePage.tsx`, `WorkPage.tsx`, `NotesPage.tsx`, `LearnPage.tsx`,
  `JournalPage.tsx`, `GuestbookPage.tsx`: las páginas
- `components/LilyScene.tsx` (el lirio), `MaskField.tsx` (la máscara de segmentación en
  Trabajo), `TapedPhoto.tsx` (la foto junto al nombre)
- `components/NoteFigures.tsx`, `LearnFigures.tsx`, `LlmFigures.tsx`, `MathsFigures.tsx`,
  `DitherFigures.tsx`: las figuras que pueden usar las notas, y `FigureKit.tsx`, el marco que comparten las interactivas
- `components/Widgets.tsx`, `MusicPlayer.tsx`, `Updates.tsx`: la barra lateral
- `components/SmoothScroll.tsx`, `ScrollRail.tsx`: el desplazamiento con la rueda y la
  barra de desplazamiento para el mouse
- `components/Analytics.tsx`: cuenta en GoatCounter cada cambio de página, no solo la
  primera
- `components/NotFoundPage.tsx`: la página para direcciones que no existen, en el idioma de
  la dirección
- `lib/i18n.tsx`, `lib/route.tsx`: idiomas y direcciones
- `lib/markdown.ts`, `lib/notes.ts`, `lib/glossary.ts`: la lectura de las notas, y los términos de Aprende ML que usan
- `lib/progress.ts`, `content/experiments.ts`: el progreso de Aprende ML, compartido con los experimentos de las notas
- `scripts/check-figures.mjs`: la revisión en navegador detrás de `npm run check:figures`
- `content/series.ts`: las series a las que pueden pertenecer las notas
- `lib/seal.mjs`, `scripts/journal.mjs`: sellar y abrir el diario
- `lib/seo.tsx`, `lib/og.ts`: metadatos e imágenes de vista previa
- `scripts/`: los pasos de la compilación, e IndexNow
- `app/globals.css`: todos los estilos

## Paquetes relacionados

Partes de este sitio se volvieron paquetes de código abierto, cada uno con su propio repo:

- [dither-moon](https://github.com/KanuSaru/dither-moon): la Luna en su fase real, en píxeles de 1 bit
- [dither-model](https://github.com/KanuSaru/dither-model): cualquier archivo STL como pixel art de 1 bit que gira
- [dither-player](https://github.com/KanuSaru/dither-player): un reproductor de música con un visualizador de 1 bit
- [leave-a-mark](https://github.com/KanuSaru/leave-a-mark): el libro de visitas, en un Cloudflare Worker
- [still-breathing](https://github.com/KanuSaru/still-breathing): el revisor mensual de enlaces
