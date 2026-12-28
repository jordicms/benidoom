# Benidoom · Viernes de tardeo

**[Jugar en el navegador](https://jordicms.github.io/benidoom/)** · [Duelo con Don Litrona](https://jordicms.github.io/benidoom/#duelo) · [La última campanada](https://jordicms.github.io/benidoom/#casco)

Es viernes a las 18:30 en **Benicàssim**. Los padres han tomado las terrazas de la Plaça de la Constitució. Mientras brindan, sus trasgos en patinete van a por el corazón de la ciudad. Defiende la plaza antes de que el eclipse alcance el campanario.

![Un padre de terraza y un trasgo en patinete frente al corazón de la plaza, con el mural de Bayer al fondo](docs/viernes.jpg)

## Jugar en local

Necesitas Git, Node.js 22.12 o posterior, npm y un navegador moderno con WebGL 2. La primera preparación requiere conexión a Internet.

```bash
git clone https://github.com/jordicms/benidoom.git
cd benidoom
npm run ciudad && npm start
```

Abre [localhost:3000](http://localhost:3000) y pulsa **Jugar**. A partir de la segunda vez basta con `npm start`. Puedes cambiar el puerto con `PORT` y la interfaz de escucha con `HOST`.

Para llevarte el juego en un solo archivo, ejecuta `npm run portable`. Copia **Benidoom.html** y ábrelo en un navegador de escritorio. Incluye el sector, las texturas, los personajes, la música, los efectos y las fuentes. Para servirlo desde una carpeta web, `npm run build` genera la versión de varios archivos en `dist/`.

## Nivel 1 · Viernes de tardeo

El combate y el cronómetro arrancan al dar el primer paso o disparar. Puedes mirar alrededor, abrir el plano y cambiar los ajustes antes de empezar.

1. **Salida del cole**. Apunta al trasgo de la gorra. Los patinetes van directos al corazón. Si la barra rosa llega a cero, pierdes aunque sigas en pie.
2. **Mesa para ocho**. Los padres de camisa hawaiana brindan antes de lanzar sus jarras. Muévete de lado y vigila los accesos del radar. Entre oleadas el corazón recupera hasta 10 puntos y recibes cartuchos.
3. **Terraza llena**. Llegan por ambos lados de la plaza. Usa la escopeta contra los grupos y reserva los botiquines para el final.
4. **Don Litrona**. Cada vez que pierde un cuarto de vida se para a beber y queda a tiro. Después de cada trago se mueve y lanza jarras más rápido. A partir del segundo, lanza tres en abanico.

Al ganar, pulsa **Siguiente nivel** para continuar en Sant Tomàs. Desde **Niveles** puedes entrar en cualquiera de las dos misiones o practicar el duelo por separado.

## Nivel 2 · La última campanada

![Vista de la iglesia desde el carrer de Mossén Oliver con los guardianes y la escopeta](docs/casco.jpg)

Pulsa **M** o toca el radar para detener el juego y consultar el recorrido. Los números corresponden a las tres brechas. El dorado señala la etapa actual y el turquesa, las que ya has completado. La línea discontinua guía hasta el objetivo evitando los edificios.

1. **Carrer Sant Tomàs**. Sal de Mossén Oliver frente a la iglesia. Elimina a los guardianes. Cuando suene la campana, dispara al núcleo de la brecha.
2. **Carrer el Trinquet**. Sigue el trazado amarillo del radar hacia el norte. Aprovecha la calle estrecha para alcanzar a varios enemigos con la escopeta.
3. **Plaça de la Constitució**. Avanza por Bayer y rodea la iglesia. Muévete de lado para esquivar los proyectiles azules.
4. **Sant Tomàs**. Vuelve al campanario. Las campanadas del jefe anuncian sus descargas. Al perder la mitad de la vida, invoca refuerzos.

![Plano del sector con las tres brechas, la iglesia y la ruta al primer objetivo](docs/plano.jpg)

## Controles

Los botiquines, las corazas y los cartuchos se recogen al pasar sobre ellos. La pistola tiene munición infinita. En **Ajustes** puedes elegir Paseo, Arcade o Pesadilla, regular el audio y la sensibilidad, invertir el eje vertical, reducir el movimiento y cambiar la resolución. El navegador guarda los ajustes y la mejor puntuación de cada nivel y dificultad cuando está disponible el almacenamiento local.

| Acción | Ordenador | Pantalla táctil |
| --- | --- | --- |
| Moverse | WASD | Palanca izquierda |
| Correr | Mantén Mayús | Lleva la palanca al borde |
| Apuntar | Ratón o flechas izquierda y derecha | Arrastra por la escena |
| Disparar | Clic izquierdo o espacio | Pulsa o mantén la mira |
| Cambiar de arma | Q, rueda, 1 para escopeta o 2 para pistola | Flechas circulares |
| Plano y ruta | M o Tab | Toca el radar |
| Pausa | Esc o P | Botón de pausa |
| Silenciar y pantalla completa | V y F | Iconos del menú |

Si el navegador no captura el ratón, mantén pulsado el botón derecho y arrastra para girar. Con teclado y en móvil hay ayuda de puntería. Para jugar en móvil conviene girar el teléfono en horizontal.

## Cómo se importa la ciudad

El submódulo `ciudad` apunta a [Brisa en la revisión 2864601](https://github.com/jordicms/gtaksim/tree/2864601d8e660ef60b9887d7e691b208cbb411a3). La revisión completa queda registrada en Git. La preparación inicial descarga el submódulo con profundidad uno e instala las dependencias de Benidoom desde `package-lock.json` si faltan.

- [scripts/sector.mjs](scripts/sector.mjs) lee la cartografía y los generadores de geometría de Brisa. Conserva los índices originales de las fachadas antes de recortar un sector de 117 × 145 m con un margen de edificios de fondo.
- La preparación también ejecuta el generador de Bayer para recuperar las terrazas, rótulos y jardineras de la plaza. El mural frente al Teatre Municipal se dibuja con el código de Brisa y se guarda en una textura WebP de 2048 píxeles de ancho.
- Se mantienen los contornos, la altura de los edificios, los comercios y los modelos singulares. Se nivela el suelo para el combate. Los cierres de las salidas, el eclipse, la iluminación y las criaturas forman parte de la ficción.
- [src/tardeo.js](src/tardeo.js) define los accesos a la plaza, las oleadas y las fases de Don Litrona. [src/level.js](src/level.js) contiene el recorrido de Sant Tomàs y los límites del sector. [src/arena.js](src/arena.js) comparte las huellas entre el movimiento, los impactos, la navegación y el plano.
- [src/game.js](src/game.js) contiene la simulación. El escenario usa Three.js y los dibujos de [art/](art/) se convierten en hojas de sprites al compilar.

Para probar otra revisión, sustituye el valor de `REV` por su identificador completo. Revisa antes que el submódulo esté limpio.

```bash
REV=2864601d8e660ef60b9887d7e691b208cbb411a3
git -C ciudad fetch --depth 1 origin "$REV"
git -C ciudad checkout --detach "$REV"
git add ciudad
npm run ciudad
npm run check
```

Guarda el nuevo puntero en un commit de Benidoom tras verificar el recorrido. Los archivos generados viven en `.generated/` y `dist/`. El servidor sólo publica `dist/`.

## Publicación en GitHub Pages

Cada cambio en `main` inicia [Benidoom en GitHub Pages](https://github.com/jordicms/benidoom/actions/workflows/pages.yml). El flujo descarga la revisión fijada de `ciudad`, instala las dependencias con `npm ci`, prepara el casco y ejecuta `npm run check`. Las pruebas de navegador sirven el juego bajo `/benidoom/` para detectar rutas que solo funcionarían en la raíz del dominio.

Si las pruebas pasan, se publica únicamente `dist/`. Para volver a desplegar la misma versión, abre el flujo en **Actions**, pulsa **Run workflow** y selecciona `main`. En **Settings → Pages**, la fuente de publicación debe ser **GitHub Actions**.

## Pruebas

- `npm test` comprueba la extracción del mural, los recorridos, las colisiones, el daño al corazón, las fases del jefe y el reinicio. Un jugador simulado recorre ambos niveles en cada dificultad usando los controles normales.
- `npm run check` compila y ejecuta además pruebas de escritorio y móvil con Playwright. Prueba también el HTML portátil con la red desactivada. Requiere Chrome o Chromium. Si la ruta no se detecta, define `CHROME_PATH`.
- El rendimiento depende de la aceleración gráfica. La resolución automática reduce la carga en equipos lentos. En modo Retro se ven píxeles más marcados.

## Créditos

Escenario adaptado de [Brisa · Benicàssim](https://github.com/jordicms/gtaksim), de jordicms. Cartografía de [© OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright) y de la [Dirección General del Catastro](https://www.catastro.hacienda.gob.es/esp/inspire.asp). Los comercios y edificios sirven de referencia geográfica. Las situaciones y los personajes son imaginarios.

Arte de píxel creado para Benidoom. Música y efectos originales generados con Sound y editados para la partida. La compilación incluye los avisos de licencia de [Three.js](https://threejs.org/), [Jersey 10](https://fonts.google.com/specimen/Jersey+10) y [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed).
