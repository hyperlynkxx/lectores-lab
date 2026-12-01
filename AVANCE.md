#### AVANCE · la corrida de `lectores que responden`

- **Estado**: en-curso
- **Arrancó**: 2026-12-01 10:57 (hora de Argentina). El techo es 24 horas después: 2026-12-02 10:57.
- **Etapa actual**: 6 · Pruebas y /decidir (las piezas de 2 a 5 están escritas, sin probar)
- **Próximo paso**: probar con Playwright contra el sitio local (`npx vite` en 5191 y `node servidor/almacen.mjs --limpio` en 5192), con los códigos de `~/.kx/lectores-lab/codigos.json`: los cuatro flujos de `CORRIDA.md`, cada uno a 375 px, el código equivocado y los dos lectores contra el servidor. Arreglar lo que falle, capturas a `docs/capturas/` (solo lectores inventados), y después lo mismo contra el publicado.

#### Registro

- 2026-12-01 10:57 · Repo creado y `CORRIDA.md` escrito desde la sesión del interrogatorio. Pages en modo workflow.
- 2026-12-01 10:58 · Arranca la primera sesión de la corrida. Candado escrito.
- 2026-12-01 11:05 · Etapa 1: Vite + React + TypeScript, base `/lectores-lab/`, workflow de Pages copiado de hyperlynkx-main. La piel copiada de `index.css` a CSS plano (sin Tailwind: el laboratorio no la necesita y pesa menos). El fragmento y su capa copiados a `contenido/`, y `scripts/fragmento.mjs` los pasa a 30 bloques, 59 oraciones y 48 conceptos con id, y ancla los 39 conceptos fijados de la capa a su oración.
- 2026-12-01 11:20 · Etapa 1: cifrado y almacén. `src/lib/cifra.ts` con el esquema de `/r/cat-turner` y un sobre por lector (llave de datos propia, cerrada con su código y con el de Teo). `src/lib/almacen.ts` con la interfaz `Almacen` y dos implementaciones: navegador (semilla + localStorage) y servidor (`servidor/almacen.mjs`, append-only). La semilla en claro vive en `~/.kx/lectores-lab/` (`armar-semilla.mjs` → `semilla.json`), y `scripts/sembrar.ts` la cifra a `public/datos/`: Cat (su mensaje y la respuesta de Teo con sus 9 pares) y tres lectores inventados. Códigos en `~/.kx/lectores-lab/codigos.json`.
- 2026-12-01 11:50 · Etapas 2 a 5 escritas, con tres alternativas cada una y selector (`?alt=`, o por pieza `?comentar=b`): comentar (margen, en línea, panel), respuesta entera (documento, tarjetas, al lado), companion (globo, conversación, lente; 15 respuestas preescritas en `src/datos/companion.ts` y los fijados de la capa), bandeja (correo, columnas, sobre el texto) y la vista de dos columnas que se arma sola de las citas. `/decidir` con las alternativas, lo decidido y las casillas.
- 2026-12-01 12:00 · Vite 8.4 traía un binario de rolldown que el control de aplicaciones de Windows bloquea: se fija `vite@8.3.0` y `rolldown@1.2.8` por `overrides`, las mismas que ya corren en hyperlynkx-main. Compila.
