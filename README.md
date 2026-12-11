# Ageramotors · Taller de motos en El Vendrell

Web del taller Ageramotors Mecànica Motos (Carrer de l'Anoia, 50, El Vendrell).

Portada con un recorrido 3D por una moto: cada gesto de scroll lleva a un servicio (mantenimiento, neumáticos, frenos, transmisión, electricidad, diagnosis y cita) y la moto resalta las piezas de ese servicio. Después vienen el taller, un configurador de color, las opiniones, el horario y el contacto.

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

## Datos legales

Los datos del titular (nombre, NIF, alojamiento) se rellenan en `src/data.js`, en el bloque `legal`. Mientras falten, las páginas legales los muestran como «pendiente».

## Créditos

Modelo 3D: «Three Cylinder Naked Street Bike» de Jamie Hamel-Smith (Sketchfab), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Adaptado y comprimido con `scripts/preparar-moto.mjs`.
