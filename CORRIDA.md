#### CORRIDA.md · lo que tiene que hacer la corrida agéntica de `lectores que responden`

> **Esto lo lee una sesión de Claude que corre sola, sin Teo adelante.** La arranca y la retoma la tarea
> programada `lectores-lab-corrida`, cada hora. El plan entero, con todas las decisiones de Teo, está en
> `centro-masterplanes/masterplanes/lectores que responden.md` de la bóveda: **leelo entero antes de nada.**
> Si este archivo y el masterplan dicen cosas distintas, gana el masterplan.

#### Antes de hacer cualquier cosa

1. Todo desde la raíz de la bóveda, `C:\Users\teo\Desktop\kx-system`. El repo del laboratorio es
   `centro-paginas/lectores-lab/` (remoto `hyperlynkxx/lectores-lab`). `git pull` ahí.
2. **Leé `AVANCE.md`** de este repo. Si su primera línea de estado dice `terminada`, **no hagas nada**:
   apagá la tarea `lectores-lab-corrida` si sigue prendida (`update_scheduled_task`, `enabled: false`) y
   terminá.
3. **El candado.** Si existe `.corrida-en-curso` y su hora tiene menos de 25 minutos, otra sesión está
   corriendo: terminá sin hacer nada. Si no, escribilo con la hora de ahora, y **reescribilo cada vez que
   termines un paso** (es el latido). No se commitea: está en `.gitignore`.
4. **El techo.** `AVANCE.md` dice cuándo arrancó la corrida. Si pasaron 24 horas, cerrá como en «Al
   terminar», con lo que haya, y anotá que frenó por el techo.

#### Las reglas, sin excepción

- **Solo tocás este repo** y estos archivos de la bóveda: `AVANCE.md` y el masterplan (solo su
  `#### Avance` y el estado de sus etapas 1 a 6). **Nunca** hyperlynkx-main, lynkx-hub, kx-tablero ni
  otro repo. Lo que necesites de hyperlynkx (el estilo, las fuentes, el fragmento, sus capas) **se copia**.
- **Nunca preguntes ni esperes.** Lo que sería de Teo, lo decidís con tu mejor criterio, lo anotás en
  `AVANCE.md` con su porqué, y lo dejás como casilla en `/decidir`. Si algo te bloquea de verdad (un
  permiso, una cuenta), anotalo, saltealo y seguí con otra pieza.
- **Nada en claro de los lectores entra a este repo, que es público.** El mensaje de Cat y lo de los
  lectores de prueba viven en la bóveda (`kx-innie/12 - mensajes/processed/26.11.29 - cat-turner/` y lo
  que inventes en `~/.kx/lectores-lab/`), y al repo entra solo cifrado, con el esquema de
  `centro-operativo/herramientas/intercambio.mjs` y `centro-paginas/hyperlynkx-main/src/routes/Intercambio.tsx`
  (AES-GCM, llave del código con PBKDF2). El fragmento publicado sí puede ir en claro: ya es público.
- **Los códigos** (uno por lector y uno de Teo que abre todo) viven en `~/.kx/lectores-lab/codigos.json`,
  nunca en el repo.
- **Commiteá seguido**, con mensajes en castellano y sin em-dashes, terminados en
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, y pusheá. Cada push publica el sitio en
  `https://hyperlynkxx.github.io/lectores-lab/`; esperá el deploy con
  `node centro-operativo/herramientas/esperar-deploy.mjs centro-paginas/lectores-lab` antes de probar
  lo publicado.
- **Todo lo que escribas para Teo**, en castellano rioplatense, sin em-dashes, y los nombres técnicos en
  kebab-case. **Lo que ve un lector**, en inglés, porque los lectores (Cat) leen en inglés.
- **Corridas mecánicas** (barridos, screenshots, pruebas largas) en un subagente Sonnet. El diseño, en
  vos.

#### Qué construir

Las **etapas 1 a 6** del masterplan, en orden. La 7 y la 8 no son de la corrida.

1. **El laboratorio.** Vite + React + TypeScript, base `/lectores-lab/`, publicado con un workflow de
   Pages (Pages ya está prendido en modo workflow). La piel de hyperlynkx copiada de
   `centro-paginas/hyperlynkx-main/src/index.css` y su `DESIGN-ensayo.md`. *Interpretative Amputation*
   copiado de `src/content/fragments/04-interpretative-amputation.mdx` y su capa
   `capas/interpretative-amputation.json`. Una capa de datos detrás de una interfaz `almacen`: una
   implementación en el navegador para lo publicado, y otra contra un servidor local chico (node) para
   las pruebas de dos lectores. El hilo de Cat sembrado como primer lector; tres lectores de prueba más,
   marcados como inventados en todo lo que se vea.
2. **Comentar el fragmento**: seleccionar una oración, un bloque o un concepto y comentarlo; hilo sin
   límite entre el lector y Teo.
3. **La respuesta entera**: secciones con subtítulo, citar pasajes del fragmento, adjuntar link o video
   (YouTube embebido), borrador en el navegador.
4. **El companion**: el lector selecciona y pregunta; respuestas preescritas para los pasajes más
   probables, con el concepto exacto, quién lo pensó y dónde se estudia (el criterio de
   `.claude/skills/contestar-bloques/SKILL.md`, «Rigor conceptual»); para el resto, que contesta cuando
   esté el servidor.
5. **La bandeja de Teo**, con su código: aprobar, descartar, contestar; y cuando Teo contesta una
   respuesta entera citando lo del lector, la vista de dos columnas con los pares del mismo color se arma
   sola (el formato de `/r/cat-turner`).
6. **Pruebas y `/decidir`.**

**De cada pieza visible (2, 3, 4 y 5), tres alternativas de verdad distintas**, navegables con un selector
(`?alt=a|b|c` y un control visible). Lo que no se ve (el modelo de datos, el cifrado) lo decidís vos y lo
reportás.

#### Cómo se prueba

Con Playwright (ya instalado: `require('playwright')`, `chromium.launch()`), de punta a punta y contra el
sitio local y después contra el publicado:

- un lector comenta, Teo aprueba y contesta, el lector vuelve a contestar; lo mismo con una respuesta
  entera, hasta la vista de dos columnas;
- **a ancho de celular** (375 px), cada flujo;
- **con un código equivocado**: un lector no abre lo de otro ni la bandeja, y sin código no se ve nada;
- **dos lectores a la vez** comentando el mismo pasaje, contra el servidor local, sin pisarse.

Cada falla se arregla y se vuelve a probar. Las capturas que importen van a `docs/capturas/` del repo
(sin datos en claro de Cat: usá los lectores inventados para las capturas).

#### `/decidir`

Una página del sitio, que abre el código de Teo: cada pieza con sus tres alternativas lado a lado (con un
link a cada una), lo que decidiste sola con su porqué, y una casilla por cada decisión de Teo, guardada en
su navegador y exportable. Es lo primero que Teo va a abrir.

#### `AVANCE.md`

Append-only, una línea por paso, con la hora. Arriba, el estado (`en-curso` o `terminada`), cuándo
arrancó y la etapa actual. **Antes de cortar por cualquier motivo, dejá escrito el próximo paso exacto**,
para que la sesión siguiente arranque sin releer todo.

#### Al terminar

1. `AVANCE.md` en `terminada`, con el resumen: qué se hizo, qué decidiste sola, qué quedó afuera.
2. En el masterplan: etapas 1 a 6 en `cerrada` (o lo que corresponda), y una línea en `#### Avance`.
   Commit en la bóveda **solo de ese archivo**, con `git commit -- "<ruta>"`, y push.
3. Una línea en `centro-operativo/mantenimiento/patch notes/26.12 - Patch Notes.md` (creálo si no existe,
   con el formato del de 26.11), en la sección del día, arriba. Commit solo de ese archivo.
4. Apagá la tarea `lectores-lab-corrida`.
5. Un aviso al celu de Teo (`PushNotification`) con el link a `/decidir` y el código de Teo.
6. Borrá `.corrida-en-curso`.
