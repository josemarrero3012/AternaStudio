# Web de Aterna Studio

Aquí está el código de la web de Aterna Studio, un estudio digital que hace webs a medida, SEO, mantenimiento y asistentes con IA.

**De momento la web está terminada.** Lo que hay en `main` es la versión final.

**Web oficial:** https://aternastudio.com
(La demo de GitHub Pages, https://josemarrero3012.github.io/AternaStudio/, muestra siempre lo último de `main`; la web oficial cambia cuando se sube una entrega.)

**Vista previa con casos de éxito:** https://josemarrero3012.github.io/AternaStudio/casos/
Es la web oficial más la sección «Casos de éxito», con [Calma Café](https://josemarrero3012.github.io/AternaStudio/casos/trabajo/calma-cafe) y [The Fragrance Bar](https://josemarrero3012.github.io/AternaStudio/casos/trabajo/the-fragrance-bar). Vive en la rama `casos-de-exito` y es para cuando formalicemos esos dos proyectos; hasta entonces esas páginas no se indexan.

## Para subirla

Los pasos para compilarla y subirla a Hostinger, lo que no está en el repositorio (la contraseña del correo del formulario) y cómo comprobar que todo funciona están en [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md). En resumen:

```bash
npm ci
npm run package   # deja en entregas/ el zip y su nota
```

y se entregan los dos archivos a quien la sube: la nota explica cómo subirla a `public_html/` y qué comprobar después.

Las dos demos de GitHub Pages se vuelven a publicar solas cada vez que se sube algo a `main` o a `casos-de-exito`.

## Qué he hecho hasta ahora

- Saqué la paleta de colores del vídeo de la portada y después la aclaré, de casi negro a un azul índigo.
- Añadí iconos animados en SVG a lo largo de la web y una pequeña animación para cada servicio.
- Reorganicé el contenido para que cada idea salga una sola vez y las secciones no repitan lo mismo.
- Preparé la publicación automática en GitHub Pages, para tener una demo que se actualiza con cada cambio.
- En «Cómo trabajamos» cambié la imagen por una raíz de luz: el titular queda sobre una línea de la que cuelgan raíces con lo que se decide antes del código, y esa línea se convierte en el eje de las fases. Al bajar, la luz avanza por el eje y enciende cada fase cuando llega a ella.
- Añadí el neerlandés y el alemán, y arreglé que al cambiar de idioma algunas frases se quedaran en el anterior.
- Rehíce el menú del móvil para que se abra igual de suave esté donde esté la página.
- Di a cada idioma sus propias direcciones (`/en`, `/nl` y `/de`, con el español en la raíz) para que Google indexe las cuatro versiones, cada una con su título, su descripción y los enlaces `hreflang` que las relacionan.
- Llevé las raíces a más sitios sin llenar la web: cuelgan del eje del método, crecen donde acaba y sostienen la palabra «Aterna» del pie.
- Añadí las páginas legales que pide una empresa registrada en Alemania (Impressum, Datenschutzerklärung y el aviso legal en español).
- Usé una versión clara del logo para que se lea bien sobre el fondo oscuro, también en el pie.
- Cada idioma tiene su propia página 404.
- Reescribí los textos de los cuatro idiomas para que suenen más naturales.
- La portada es ahora un recorrido: al bajar, la cámara cruza un túnel de raíces de luz hasta el símbolo de Aterna en 3D, con paralaje al mover el ratón. Son 120 fotogramas renderizados en Blender (`scripts/journey/`), con una pantalla de carga que se funde desde el centro, el titular entrando palabra a palabra, tarjetas de vidrio junto al símbolo y un cursor nuevo para toda la web. El símbolo 3D también está como archivo de Blender: `scripts/journey/aterna-mark.blend`.
- La portada pasa a ser el árbol de Aterna hecho de partículas de luz (WebGL), con la técnica de las portadas de partículas como la del tigre de TIGRIS: al abrir, las partículas llegan desde la profundidad y forman el árbol del símbolo; al bajar, se deshacen en raíces («Lo que no se ve…») y de ellas crece un árbol de verdad, de copa redonda, que se suelta en luz cuando «01 — Estudio» sube por encima y se funde con ella. La entrada sigue la composición de TIGRIS (el nombre enorme sobre el árbol, que se va al empezar el scroll) y, al pasar el ratón, las partículas brillan sin moverse.
- El asistente de la esquina responde con los textos de la web sin ninguna API: busca por palabras en cualquier dispositivo y, en ordenador, carga un modelo pequeño que se sirve desde la propia web. También tiene «Ayúdame a elegir», que deja el mensaje escrito para WhatsApp o para el formulario.
- Pulí el acabado de toda la web: al cambiar de página, un velo de noche sube con una raíz de luz en el borde y el símbolo en el centro, y la nueva página entra desde debajo; todas las secciones llevan la misma etiqueta (un nodo con su raíz de luz y el número en orquídea); los titulares equilibran sus líneas y los párrafos evitan las viudas; el bloque de contacto final alinea texto y botón, y las páginas legales tienen un índice fijo que marca el apartado que se está leyendo.
- Llevé el diseño de las tarjetas de «Estudio» (marco con el degradado del logo y motas de luz, texto blanco arriba y el dibujo en un panel casi negro) a toda la web: servicios de la portada y de /servicios, planes (el precio va en el panel), creencias de /estudio, ejemplos y el formulario de contacto. Para que las secciones no se sientan como bloques pegados, las partículas del árbol siguen flotando por toda la web en una capa de polvo de luz con paralaje, y los bloques que aparecían de golpe ahora entran al hacer scroll.
- Redibujé los dibujos de los servicios y de las creencias de /estudio con el mismo nivel que los de «Estudio» (escenas reconocibles con su bucle: la ventana de una web, la búsqueda con tu resultado subiendo, los servidores con el escudo, el teléfono con la voz; la lupa sobre la rotura, las barras con su cifra real y la curva del movimiento). Las etiquetas de sección («01 — Estudio») son más grandes, y el texto pasa de Archivo a Geist, de la misma familia que la mono de las etiquetas; los titulares siguen en Fraunces.
- La web pasa a contarse como **un día con tu web**. Cada servicio tiene su hora (el diseño web al amanecer, el SEO a mediodía, el asistente telefónico al cerrar y el mantenimiento de madrugada) y se prueba en vez de explicarse. Detrás hay un solo paisaje de noche con el árbol de la portada: al bajar, el reloj corre, el sol cruza el cielo y la luz cambia poco a poco, sin cortes de color. El visitante escribe el nombre de su negocio y lo ve en un boceto de su web, en el buscador, en una llamada y en el registro de la noche; con un botón, lo que ha elegido llega escrito al formulario. Las fichas de servicio abren bajo ese mismo cielo, y el cierre de cada página es el amanecer siguiente.
- Las etiquetas dejan de ir en mayúsculas y monoespaciada (una fuente menos que descargar), y la portada dice qué hacemos y ofrece dos caminos desde el primer momento.

## Cómo está organizada

Quería que cambiar algo fuera fácil sin tener que buscar por todo el código, así que cada cosa tiene su sitio:

- Todos los textos, en español, inglés, neerlandés y alemán, están en `src/lib/dict.ts`; los de «Un día con tu web», en `src/lib/texts/day.ts`.
- Los precios de los servicios, en `src/lib/pricing.ts`.
- Los colores, las tipografías y los espacios, en `src/styles/tokens.css`; la luz de cada hora, en `src/lib/sky/config.ts`.

La web no usa fotos. El árbol de partículas y el paisaje se dibujan en el navegador, las imágenes del boceto son SVG que toman los colores del estilo elegido, y el resto está hecho con CSS: luz, líneas y tipografía.

## Con qué está hecha

Next.js y React con TypeScript, y GSAP para algunas animaciones. Se exporta como web estática, así que el servidor no necesita Node: basta con subir la carpeta que se genera. El formulario de contacto envía el correo con un pequeño script en PHP (en la demo de GitHub Pages no envía, porque ahí no hay PHP).

## Probarla en local

```bash
npm install
npm run dev
```

Y se abre en http://localhost:3000. Dónde está cada cosa lo explico en [docs/DESARROLLO.md](docs/DESARROLLO.md), y cómo se sube a Hostinger, en [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md).
