# Simulador de Electrónica 3D — instrucciones para cada sesión de trabajo

## Qué es este proyecto

Laboratorio 3D de electrónica, Arduino y ESP32 **en español**, para alumnos de secundaria (12 a 15 años).
Lo usa Edgar, docente de Tecnología (Electrónica) en una secundaria técnica de Morelos, con proyector en clase,
y sus alumnos desde el celular en casa. Es la base de su futuro "Laboratorio Virtual".

No intenta reemplazar a Tinkercad o Wokwi: los complementa con **prácticas guiadas y explicaciones a la medida de secundaria**.

## Estilo del contenido

- Español de México, lenguaje sencillo, frases cortas, sin tecnicismos innecesarios (si usas uno, explícalo).
- **Código en C++ explicado línea por línea y por bloques**, fácil de entender para alumnos de secundaria.
- Cada práctica: objetivo en una oración, lista de material, circuito 3D que se arma paso a paso (botón "Siguiente"),
  código explicado, simulación del resultado, 3 preguntas de comprobación y un reto extra.
- Combinar modelos 3D con **fotos reales** de los componentes.

## Tecnología

- HTML, CSS y JavaScript. **three.js** desde `https://cdn.jsdelivr.net/npm/three@<versión>/` (fija una versión).
- Modelos 3D hechos con código (geometrías de three.js), ligeros, para que corran en celulares modestos.
- Estructura: `index.html` (menú), una página por módulo o práctica, código compartido en `js/comun/`.
- Debe funcionar en celular (táctil), computadora y proyector (letra grande, buen contraste).
- Se publicará con GitHub Pages desde `main`, carpeta raíz. Usa rutas relativas.
- Códigos descargables: `codigos/arduino/*.ino` y `codigos/esp32/*.ino`.

## Fotos reales

La terminal no puede descargar archivos de internet. Para fotos reales:
- Usa **URLs directas de Wikimedia Commons** (`https://upload.wikimedia.org/...`) con licencia libre, mostradas con `<img>`.
- Verifica que la URL exista (con la herramienta de búsqueda o de lectura web) antes de usarla.
- Registra cada foto en `CREDITOS.md` (autor, licencia y enlace a la página de Commons).
- Si la foto no carga, la página debe seguir funcionando (texto alternativo).
- Nunca fotos de personas.

## Habilidades (skills) disponibles

Al empezar la sesión, revisa la lista de habilidades (skills) que tienes disponibles. Si están, **cárgalas con la herramienta Skill antes de trabajar** en lo que corresponda y sigue sus indicaciones:

- `anthropic-skills:despiece-3d` — modelos 3D con three.js que se arman y desarman pieza por pieza.
- `anthropic-skills:frontend-design` — diseño visual cuidado de las páginas.
- `anthropic-skills:motion-web` y `anthropic-skills:motion-design` — animaciones y transiciones.
- `anthropic-skills:systematic-debugging` — cuando algo falle, encontrar la causa antes de corregir.
- `anthropic-skills:verification-before-completion` — verificar antes de marcar un pendiente como terminado.
- Si aparece alguna otra habilidad que sirva para este proyecto (por ejemplo, una de Vercel o de otro proveedor para construir escenas 3D, interfaces o animaciones), úsala también.
- Si una habilidad no está disponible, continúa normalmente; no es un error.
- Anota en la bitácora qué habilidades usaste.

## Flujo obligatorio de cada sesión

1. **Fecha límite:** si la fecha y hora actual es posterior al **10 de diciembre de 2026, 13:00 (hora de Ciudad de México)**,
   no trabajes: escribe una línea en BITACORA.md diciendo "Sesión omitida por fecha límite", haz commit y termina.
   (Edgar puede cambiar esta fecha editando esta línea.)
2. Actualiza el repositorio (`git pull`).
3. **Candado:** si existe `EN_CURSO.md` y la hora escrita en él tiene **menos de 2 horas**, otra sesión está trabajando:
   termina sin cambiar nada. Si no existe o es más viejo, créalo con la fecha y hora actual, haz commit y push.
4. Lee las últimas entradas de `BITACORA.md` y luego `PENDIENTES.md`.
5. Toma el **primer pendiente sin marcar** (`- [ ]`), en orden. Si es muy grande, divídelo en subpendientes dentro de PENDIENTES.md y haz el primero.
6. Trabaja con calidad y **verifica**: abre la página en un navegador sin interfaz (Playwright o similar, si se puede instalar),
   revisa errores en la consola, que la escena 3D se dibuje y que se vea bien a 390 px de ancho y en escritorio.
   Revisa que el código de Arduino/ESP32 sea correcto (compílalo con arduino-cli si se puede instalar).
7. Marca el pendiente como `- [x]` y agrega una entrada en `BITACORA.md`: fecha y hora, qué hiciste, qué sigue y problemas.
8. Haz commit con un mensaje claro en español y push a `main`. **Haz commits frecuentes**, porque la sesión puede cortarse por el límite de uso.
9. Si todavía tienes tiempo, actualiza la hora de `EN_CURSO.md` y toma el siguiente pendiente.
10. Al terminar, **borra `EN_CURSO.md`**, haz commit y push.

## Reglas

- No borres ni rehagas trabajo de sesiones anteriores sin una razón clara; si cambias algo, explícalo en la bitácora.
- Seguridad eléctrica: las prácticas son de bajo voltaje (5 V / 3.3 V). Nunca incluyas prácticas con 127 V.
- Si algo necesita una decisión de Edgar, anótalo en "Preguntas para Edgar" de BITACORA.md y continúa con lo demás.
