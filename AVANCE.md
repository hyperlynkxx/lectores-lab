#### AVANCE · la corrida de `lectores que responden`

- **Estado**: terminada
- **Arrancó**: 2026-12-01 10:57 (hora de Argentina). El techo es 24 horas después: 2026-12-02 10:57.
- **Etapa actual**: las seis cerradas. Lo que sigue es de Teo: elegir en `/decidir`; la etapa 7 (el backend real) espera eso y la cuenta de Cloudflare.
- **Próximo paso**: ninguno de la corrida. La tarea `lectores-lab-corrida` queda apagada.

#### Registro

- 2026-12-01 10:57 · Repo creado y `CORRIDA.md` escrito desde la sesión del interrogatorio. Pages en modo workflow.
- 2026-12-01 10:58 · Arranca la primera sesión de la corrida. Candado escrito.
- 2026-12-01 11:05 · Etapa 1: Vite + React + TypeScript, base `/lectores-lab/`, workflow de Pages copiado de hyperlynkx-main. La piel copiada de `index.css` a CSS plano (sin Tailwind: el laboratorio no la necesita y pesa menos). El fragmento y su capa copiados a `contenido/`, y `scripts/fragmento.mjs` los pasa a 30 bloques, 59 oraciones y 48 conceptos con id, y ancla los 39 conceptos fijados de la capa a su oración.
- 2026-12-01 11:20 · Etapa 1: cifrado y almacén. `src/lib/cifra.ts` con el esquema de `/r/cat-turner` y un sobre por lector (llave de datos propia, cerrada con su código y con el de Teo). `src/lib/almacen.ts` con la interfaz `Almacen` y dos implementaciones: navegador (semilla + localStorage) y servidor (`servidor/almacen.mjs`, append-only). La semilla en claro vive en `~/.kx/lectores-lab/` (`armar-semilla.mjs` → `semilla.json`), y `scripts/sembrar.ts` la cifra a `public/datos/`: Cat (su mensaje y la respuesta de Teo con sus 9 pares) y tres lectores inventados. Códigos en `~/.kx/lectores-lab/codigos.json`.
- 2026-12-01 11:50 · Etapas 2 a 5 escritas, con tres alternativas cada una y selector (`?alt=`, o por pieza `?comentar=b`): comentar (margen, en línea, panel), respuesta entera (documento, tarjetas, al lado), companion (globo, conversación, lente; 15 respuestas preescritas en `src/datos/companion.ts` y los fijados de la capa), bandeja (correo, columnas, sobre el texto) y la vista de dos columnas que se arma sola de las citas. `/decidir` con las alternativas, lo decidido y las casillas.
- 2026-12-01 12:00 · Vite 8.4 traía un binario de rolldown que el control de aplicaciones de Windows bloquea: se fija `vite@8.3.0` y `rolldown@1.2.8` por `overrides`, las mismas que ya corren en hyperlynkx-main. Compila.
- 2026-12-01 12:20 · Etapa 6: Playwright no tenía navegadores instalados; las pruebas usan el Chrome del sistema (`channel: 'chrome'`), sin descargar nada. `pruebas/flujos.cjs` corre los cuatro flujos de `CORRIDA.md`: comentario (el lector comenta, Teo contesta y eso lo aprueba, el lector vuelve, vuelve a esperar a Teo), respuesta entera hasta la vista de dos columnas, códigos equivocados y dos lectores a la vez contra el servidor local. Pasan en las tres alternativas, a 1280 y a 375 px.
- 2026-12-01 12:35 · Arreglos de lo que mostraron las capturas: los conceptos fijados de la capa le hablaban a Teo («your essay») y tenían autores en castellano, y `scripts/fragmento.mjs` los pasa a la voz del lector; la barra de selección tapaba el companion; la cabeza no alineaba con el margen; la barra de arriba ocupaba tres filas en el celular. `pruebas/capturas.cjs` deja 28 capturas en `docs/capturas/` (cada alternativa, computadora y celular), con lo de Cat escondido de la pantalla antes de sacarlas, y `/decidir` las muestra.
- 2026-12-01 12:50 · Pruebas contra el publicado: comentario y respuesta entera en las alternativas A, B y C, a 1280 y a 375, y los códigos equivocados, pasan. El hilo de Cat se abre con su código y muestra sus 9 pares y las 8 secciones de la respuesta, como en `/r/cat-turner`. Lo de dos lectores a la vez se prueba solo contra el servidor local, que es para lo que está.
- 2026-12-01 12:55 · Cerrada. Una sola sesión alcanzó para las seis etapas.

#### Resumen

**Qué se hizo.** El laboratorio en hyperlynkxx.github.io/lectores-lab, cerrado por códigos: *Interpretative Amputation* tocable por oración, concepto y párrafo; comentar con hilos sin límite; la respuesta entera con secciones, citas, links, videos de YouTube y borrador; el companion con 15 respuestas preescritas y los 39 conceptos fijados de la capa; la bandeja de Teo con aprobar, dejar de lado y contestar; y la vista de dos columnas que se arma sola de las citas de la contrarréplica. De cada pieza visible, tres alternativas con selector (`?alt=`, o `?comentar=`, `?responder=`, `?companion=`, `?bandeja=`). `/decidir` las muestra lado a lado con capturas, con lo decidido y ocho casillas exportables.

**Qué decidió sola**, con su porqué en `/decidir`: elegir tocando y no seleccionando; un sobre por lector en el llavero (su llave de datos, cerrada con su código y con el de Teo); códigos de tres palabras y cuatro números; registros append-only sin nada legible; contestar aprueba; los pares, de cada cita y la primera oración que la contesta; los fijados reescritos a la voz del lector; CSS plano en vez de Tailwind; vite 8.3.0 y rolldown 1.2.8 fijados por el control de aplicaciones de Windows; Playwright con el Chrome del sistema.

**Qué quedó afuera.** Que un lector no pueda escribir como Teo (necesita el servidor: etapa 7); elegir pasajes con el teclado; en el publicado, lo que manda un lector lo ve Teo solo en el mismo navegador (es el backend simulado); el companion no contesta preguntas libres (las guarda). Las etapas 7 y 8 no son de la corrida.

**Dónde está lo privado.** `~/.kx/lectores-lab/`: `codigos.json` (uno por lector y el de Teo), `semilla.json` y `armar-semilla.mjs` (lo en claro de Cat y de los lectores inventados), y `cat-dato.json` (el intercambio de Cat descifrado). Al repo entra solo `public/datos/`, cifrado.

**Cómo se corre.** `npm run dev` y `npm run servidor` (con `?almacen=servidor` en la url para usar el servidor); `node scripts/fragmento.mjs` si cambia el fragmento; `node ~/.kx/lectores-lab/armar-semilla.mjs && node scripts/sembrar.ts` si cambia la semilla; `node pruebas/flujos.cjs` y `node pruebas/capturas.cjs` para probar.
