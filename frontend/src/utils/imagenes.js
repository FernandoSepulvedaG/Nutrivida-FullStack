import deporteImg from '../assets/img/deporte.png';
import metabolicoImg from '../assets/img/metabolico.png';
import perdidaPesoImg from '../assets/img/perdida_peso.png';
import vegetarianoImg from '../assets/img/vegetariano.png';
import genericaImg from '../assets/img/logo.png';

// Imagen de cada plan base (por id) o por categoría conocida
const MAPA_IMAGENES = {
  1: deporteImg,
  2: metabolicoImg,
  3: perdidaPesoImg,
  4: vegetarianoImg,
  'Deporte': deporteImg,
  'Salud': metabolicoImg,
  'Control Peso': perdidaPesoImg,
  'Vegetariano': vegetarianoImg
};

// Imagen genérica por defecto para los planes creados en el Panel de Control
export const IMAGEN_GENERICA = genericaImg;

export const obtenerImagenPlan = (plan) => {
  if (!plan) return IMAGEN_GENERICA;
  return MAPA_IMAGENES[plan.id] || MAPA_IMAGENES[plan.categoria] || IMAGEN_GENERICA;
};
