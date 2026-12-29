# Ageramotors · Taller de motos en El Vendrell

Web del taller Ageramotors Mecànica Motos (Carrer de l'Anoia, 50, El Vendrell).

Portada con un recorrido 3D por una moto: cada gesto de scroll lleva a un servicio (mantenimiento, neumáticos, frenos, transmisión, electricidad, diagnosis y cita) y la moto resalta las piezas de ese servicio. Después vienen el taller, las opiniones, el horario y el contacto.

## Tecnología

- React 19 + Vite + Tailwind CSS 4
- React Three Fiber, drei y postprocessing para el 3D
- GSAP ScrollTrigger para el recorrido

## Uso

```bash
npm install
npm run dev      # desarrollo
npm run build    # producción en dist/
```

## Propuesta o web oficial

Con `VITE_PROPUESTA=si` en `.env`, la web pide a Google que no la muestre, el pie avisa de que es una propuesta y el aviso legal dice que falta el permiso de las fotos. Cuando el taller la acepte y dé ese permiso, se pone `no`. Si hay dominio propio y sigue en `si`, no compila.

Mientras es propuesta se publican además `/propuesta` (presentación y guía del gestor) y `/gestor` (el panel sin cuenta: cada visitante trabaja sobre una copia guardada solo en su navegador, sin tocar Sanity). Están en `src/propuesta/`.

## Datos legales

Los datos del titular (nombre, NIF, alojamiento) se rellenan en `src/data.js`, en el bloque `legal`. Mientras falten, las páginas legales los muestran como «pendiente».

## Créditos

Modelo 3D: «Three Cylinder Naked Street Bike» de Jamie Hamel-Smith (Sketchfab), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Adaptado y comprimido con `scripts/preparar-moto.mjs`.

## Panel (Sanity)

Horario, festivos, avisos, motos en venta, opiniones, fotos, teléfonos y datos legales se cambian en https://ageramotors.sanity.studio. La web lee lo publicado al abrirse; `src/cms.json` es la copia que usa si Sanity no responde, y `npm run build` la pone al día.

- El panel es propio (`studio/panel/`), no los formularios de Sanity: esos quedan en «Modo técnico», solo para administradores. La vista previa es la web con `?vista` (`src/vista.js`).
- `npm --prefix studio run demo`: el panel entero sin cuenta y sin tocar la web, para probar o enseñar.
- `npm run panel`: abre el panel en local (antes, `npm install` dentro de `studio/`).
- `npm --prefix studio run deploy`: publica los cambios hechos en el panel (`studio/`).
- Al cambiar de dominio: `npx sanity cors add https://dominio --no-credentials` dentro de `studio/`, además de `.env`.
