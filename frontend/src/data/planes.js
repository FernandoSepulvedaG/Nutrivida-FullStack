// Catálogo base de planes nutricionales (se copia a localStorage la primera vez)
export const PLANES_INICIALES = [
  { id: 1, nombre: 'Plan Rendimiento Deportivo', calorias: 2800, categoria: 'Deporte', precio: 35000, descripcion: 'Diseñado para atletas y deportistas de alto rendimiento.' },
  { id: 2, nombre: 'Plan Salud Metabólica', calorias: 2000, categoria: 'Salud', precio: 30000, descripcion: 'Enfocado en estabilizar niveles de glucosa y colesterol.' },
  { id: 3, nombre: 'Plan Pérdida de Peso', calorias: 1600, categoria: 'Control Peso', precio: 28000, descripcion: 'Déficit calórico estructurado sin perder masa muscular.' },
  { id: 4, nombre: 'Plan Vegetariano / Vegano', calorias: 2100, categoria: 'Vegetariano', precio: 32000, descripcion: 'Alimentación basada en plantas con adecuado aporte proteico.' }
];

// Opciones de los campos de contexto del registro de pacientes
export const NIVELES_ACTIVIDAD = ['Sedentario', 'Leve', 'Moderado', 'Intenso'];
export const RESTRICCIONES = ['Ninguna', 'Vegetariano', 'Vegano', 'Celíaco (sin gluten)', 'Intolerante a la lactosa', 'Diabetes'];
