// Recorrido por la moto. Cada escena: un plano de cámara y su texto.
// Coordenadas: la moto mira hacia +X, el escape queda en +Z y la cadena en -Z.
export const scenes = [
  {
    id: 'inicio',
    nav: 'Inicio',
    camera: { position: [2.4, 1.25, 3.75], target: [0.0, 0.55, 0], fov: 30 },
  },
  {
    id: 'mantenimiento',
    nav: 'Mantenimiento',
    title: 'Mantenimiento y puesta a punto',
    text: 'Aceite y filtros, bujías, líquidos y la revisión que toca según los kilómetros. Te decimos qué necesita la moto y qué puede esperar.',
    camera: { position: [0.85, 0.95, 2.3], target: [0.1, 0.58, 0.05], fov: 30 },
  },
  {
    id: 'neumaticos',
    nav: 'Neumáticos',
    title: 'Cambio de neumáticos',
    text: 'Desmontaje, montaje y equilibrado. Si tienes prisa, dilo al pedir cita y lo organizamos para que salgas rodando cuanto antes.',
    camera: { position: [0.15, 0.85, 2.45], target: [-0.62, 0.38, 0.15], fov: 30 },
  },
  {
    id: 'frenos',
    nav: 'Frenos',
    title: 'Frenos',
    text: 'Pastillas, discos, latiguillos y líquido. Lo que no se puede dejar para la semana que viene.',
    camera: { position: [1.75, 0.68, 1.3], target: [0.72, 0.38, 0.05], fov: 30 },
  },
  {
    id: 'transmision',
    nav: 'Transmisión',
    title: 'Transmisión y embrague',
    text: 'Kit de arrastre, tensado y engrase de cadena, embrague y, en los scooters, correa y variador.',
    camera: { position: [-0.6, 0.8, -1.85], target: [-0.4, 0.4, -0.1], fov: 30 },
  },
  {
    id: 'electricidad',
    nav: 'Electricidad',
    title: 'Electricidad y arranque',
    text: 'Baterías, carga, luces y esa avería eléctrica que nadie encuentra. Primero se mide, luego se cambia.',
    camera: { position: [2.5, 1.02, 0.75], target: [0.6, 0.82, 0], fov: 30 },
  },
  {
    id: 'diagnosis',
    nav: 'Diagnosis',
    title: 'La revisamos antes de presupuestar',
    text: 'Nada de presupuestos a ciegas. Miramos la moto, encontramos la avería y solo se cambia lo que hace falta.',
    camera: { position: [3.1, 2.3, 3.6], target: [0, 0.62, 0], fov: 34 },
  },
  {
    id: 'cita',
    nav: 'Pide cita',
    title: 'Pide cita y recógela a la hora acordada',
    camera: { position: [-1.9, 1.15, 3.9], target: [0, 0.5, 0], fov: 30 },
  },
]
