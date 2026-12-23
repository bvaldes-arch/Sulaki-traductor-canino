// Razas: aquí solo cambian cómo se LEEN las señales (tamaño, orejas, cola, hocico), nunca el carácter:
// la raza explica cerca del 9 % de la conducta individual (Morrill et al. 2022).
export const SIZES = { pequeno: 'Pequeño (menos de 10 kg)', mediano: 'Mediano (10 a 25 kg)', grande: 'Grande (más de 25 kg)' };
export const EARS = { erectas: 'Erguidas', caidas: 'Caídas' };
export const TAILS = { normal: 'Larga y recta', enroscada: 'Enroscada sobre el lomo', corta: 'Corta o amputada' };
export const SKULLS = { normal: 'Normal o largo', chato: 'Chato' };
export const MORPH = { size: SIZES, ears: EARS, tail: TAILS, skull: SKULLS };
export const NEUTRAL = { size: 'mediano', ears: 'erectas', tail: 'normal', skull: 'normal' };

const S = 'pequeno', M = 'mediano', G = 'grande', E = 'erectas', C = 'caidas', N = 'normal', K = 'enroscada', T = 'corta', X = 'chato';
// id: [nombre, origen, función original, tamaño, orejas, cola, hocico]
const R = {
  mestizo: ['Mestizo o no lo sé', '', '', M, E, N, N],
  akita: ['Akita', 'Japón', 'caza y guarda', G, E, K, N],
  basset: ['Basset Hound', 'Francia y Reino Unido', 'rastreo', G, C, N, N],
  beagle: ['Beagle', 'Reino Unido', 'rastreo en jauría', M, C, N, N],
  bichon: ['Bichón frisé', 'Francia y Bélgica', 'compañía', S, C, K, N],
  border: ['Border Collie', 'Reino Unido', 'pastoreo', M, E, N, N],
  boston: ['Boston Terrier', 'Estados Unidos', 'compañía', S, E, T, X],
  boxer: ['Bóxer', 'Alemania', 'guarda', G, C, N, X],
  bulldog: ['Bulldog inglés', 'Reino Unido', 'peleas con toros; hoy, compañía', M, C, T, X],
  frances: ['Bulldog francés', 'Francia', 'compañía', M, E, T, X],
  bullterrier: ['Bull Terrier', 'Reino Unido', 'peleas; hoy, compañía', G, E, N, N],
  cane: ['Cane Corso', 'Italia', 'guarda', G, C, N, N],
  caniche: ['Caniche (poodle)', 'Francia', 'cobro en agua', S, C, N, N],
  chihuahua: ['Chihuahua', 'México', 'compañía', S, E, N, N],
  chow: ['Chow Chow', 'China', 'guarda y tiro', G, E, K, N],
  cocker: ['Cocker Spaniel', 'Reino Unido', 'caza en matorral', M, C, N, N],
  collie: ['Collie', 'Reino Unido', 'pastoreo', G, E, N, N],
  corgi: ['Corgi galés', 'Reino Unido', 'pastoreo de vacas', M, E, T, N],
  dalmata: ['Dálmata', 'Croacia', 'acompañar carruajes', G, C, N, N],
  doberman: ['Dóberman', 'Alemania', 'guarda', G, C, N, N],
  dogo: ['Dogo argentino', 'Argentina', 'caza mayor', G, C, N, N],
  foxterrier: ['Fox Terrier', 'Reino Unido', 'caza en madriguera', S, C, N, N],
  galgo: ['Galgo', 'España y Reino Unido', 'caza a la carrera', G, C, N, N],
  golden: ['Golden Retriever', 'Reino Unido', 'cobro de aves', G, C, N, N],
  granjero: ['Terrier chileno', 'Chile', 'control de roedores', S, C, N, N],
  dane: ['Gran danés', 'Alemania', 'caza mayor y guarda', G, C, N, N],
  husky: ['Husky siberiano', 'Siberia', 'tiro de trineos', M, E, N, N],
  jack: ['Jack Russell Terrier', 'Reino Unido y Australia', 'caza en madriguera', S, C, N, N],
  labrador: ['Labrador Retriever', 'Canadá y Reino Unido', 'cobro', G, C, N, N],
  maltes: ['Maltés', 'Mediterráneo central', 'compañía', S, C, K, N],
  aleman: ['Pastor alemán', 'Alemania', 'pastoreo y trabajo', G, E, N, N],
  australiano: ['Pastor australiano', 'Estados Unidos', 'pastoreo', M, C, N, N],
  belga: ['Pastor belga', 'Bélgica', 'pastoreo y trabajo', G, E, N, N],
  pekines: ['Pekinés', 'China', 'compañía', S, C, K, X],
  pinscher: ['Pinscher miniatura', 'Alemania', 'control de roedores', S, E, N, N],
  pitbull: ['Pit Bull o Staffordshire', 'Estados Unidos y Reino Unido', 'peleas; hoy, compañía', G, C, N, N],
  pomerania: ['Pomerania', 'Alemania', 'compañía', S, E, K, N],
  pug: ['Pug (carlino)', 'China', 'compañía', S, C, K, X],
  rottweiler: ['Rottweiler', 'Alemania', 'ganado y guarda', G, C, N, N],
  salchicha: ['Teckel (salchicha)', 'Alemania', 'caza en madriguera', S, C, N, N],
  samoyedo: ['Samoyedo', 'Siberia', 'tiro y pastoreo de renos', G, E, K, N],
  sanbernardo: ['San Bernardo', 'Suiza', 'guarda y rescate', G, C, N, N],
  schnauzer: ['Schnauzer miniatura', 'Alemania', 'control de roedores', S, C, N, N],
  shiba: ['Shiba Inu', 'Japón', 'caza menor', M, E, K, N],
  shih: ['Shih Tzu', 'Tíbet y China', 'compañía', S, C, K, X],
  setter: ['Setter o pointer', 'Reino Unido', 'muestra de aves', G, C, N, N],
  westie: ['West Highland Terrier', 'Reino Unido', 'control de roedores', S, E, N, N],
  yorkshire: ['Yorkshire Terrier', 'Reino Unido', 'control de roedores', S, E, N, N],
};
export const BREEDS = Object.fromEntries(Object.entries(R).map(([id, [name, origin, job, size, ears, tail, skull]]) => [id, { name, origin, job, size, ears, tail, skull }]));

// Los perros grandes emiten sonidos más graves. Correlación medida en gemidos (Sibiryakova et al. 2021);
// el factor es una aproximación propia, sin calibrar: normaliza el tono al de un perro mediano.
export const PITCH = { pequeno: 0.8, mediano: 1, grande: 1.25 };

/** Límites de lectura para mostrar a la persona. */
export function limits(d) {
  const o = [];
  if (d.tail === 'corta') o.push('Con la cola corta no se puede leer su altura: la app no la tiene en cuenta.');
  if (d.tail === 'enroscada') o.push('Lleva la cola alta por naturaleza: eso no se interpreta como alerta.');
  if (d.ears === 'caidas') o.push('Las orejas caídas dicen menos: pesan la mitad.');
  if (d.skull === 'chato') o.push('Con hocico chato, el jadeo y el blanco del ojo son habituales: pesan la mitad. Si jadea fuerte en reposo o con calor, consulta al veterinario.');
  return o;
}
