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
  afgano: ['Lebrel afgano', 'Afganistán', 'caza a la carrera', G, C, N, N],
  affenpinscher: ['Affenpinscher', 'Alemania', 'control de roedores', S, E, N, X],
  airedale: ['Airedale Terrier', 'Reino Unido', 'caza y trabajo', M, C, N, N],
  appenzeller: ['Boyero de Appenzell', 'Suiza', 'pastoreo y tiro', M, C, K, N],
  australterrier: ['Terrier australiano', 'Australia', 'control de roedores', S, E, N, N],
  basenji: ['Basenji', 'África central', 'caza', M, E, K, N],
  bedlington: ['Bedlington Terrier', 'Reino Unido', 'control de roedores', S, C, N, N],
  bernes: ['Boyero de Berna', 'Suiza', 'tiro y ganado', G, C, N, N],
  bloodhound: ['Bloodhound', 'Bélgica y Reino Unido', 'rastreo', G, C, N, N],
  bluetick: ['Coonhound bluetick', 'Estados Unidos', 'rastreo', G, C, N, N],
  bobtail: ['Bobtail (antiguo pastor inglés)', 'Reino Unido', 'pastoreo', G, C, T, N],
  borderterrier: ['Border Terrier', 'Reino Unido', 'caza en madriguera', S, C, N, N],
  borzoi: ['Borzoi (galgo ruso)', 'Rusia', 'caza a la carrera', G, C, N, N],
  bouvier: ['Boyero de Flandes', 'Bélgica y Francia', 'pastoreo de vacas', G, C, N, N],
  braco: ['Braco alemán de pelo corto', 'Alemania', 'muestra de aves', G, C, N, N],
  breton: ['Bretón', 'Francia', 'muestra de aves', M, C, T, N],
  briard: ['Pastor de Brie', 'Francia', 'pastoreo', G, C, N, N],
  bullmastiff: ['Bullmastiff', 'Reino Unido', 'guarda', G, C, N, X],
  cairn: ['Cairn Terrier', 'Reino Unido', 'control de roedores', S, E, N, N],
  canichegrande: ['Caniche grande', 'Francia', 'cobro en agua', G, C, N, N],
  cardigan: ['Corgi galés de Cardigan', 'Reino Unido', 'pastoreo de vacas', M, E, N, N],
  cavalier: ['Cavalier King Charles', 'Reino Unido', 'compañía', S, C, N, N],
  chesapeake: ['Retriever de Chesapeake', 'Estados Unidos', 'cobro en agua', G, C, N, N],
  chin: ['Chin japonés', 'Japón', 'compañía', S, C, K, X],
  clumber: ['Clumber Spaniel', 'Reino Unido', 'caza en matorral', G, C, N, N],
  coonhound: ['Coonhound negro y fuego', 'Estados Unidos', 'rastreo', G, C, N, N],
  curly: ['Retriever de pelo rizado', 'Reino Unido', 'cobro en agua', G, C, N, N],
  dandie: ['Dandie Dinmont Terrier', 'Reino Unido', 'caza en madriguera', S, C, N, N],
  deerhound: ['Lebrel escocés', 'Reino Unido', 'caza a la carrera', G, C, N, N],
  elkhound: ['Elkhound noruego', 'Noruega', 'caza del alce', M, E, K, N],
  entlebucher: ['Boyero de Entlebuch', 'Suiza', 'pastoreo de vacas', M, C, N, N],
  flatcoat: ['Retriever de pelo liso', 'Reino Unido', 'cobro', G, C, N, N],
  foxhound: ['Foxhound inglés', 'Reino Unido', 'caza en jauría', G, C, N, N],
  galgoitaliano: ['Galgo italiano', 'Mediterráneo', 'compañía', S, C, N, N],
  grifon: ['Grifón de Bruselas', 'Bélgica', 'control de roedores', S, C, N, X],
  irlandes: ['Terrier irlandés', 'Irlanda', 'control de roedores', M, C, N, N],
  keeshond: ['Keeshond', 'Países Bajos', 'guarda de barcazas', M, E, K, N],
  kelpie: ['Kelpie australiano', 'Australia', 'pastoreo', M, E, N, N],
  kerry: ['Kerry Blue Terrier', 'Irlanda', 'granja y control de roedores', M, C, N, N],
  komondor: ['Komondor', 'Hungría', 'guarda de ganado', G, C, N, N],
  kuvasz: ['Kuvasz', 'Hungría', 'guarda de ganado', G, C, N, N],
  lakeland: ['Lakeland Terrier', 'Reino Unido', 'caza en madriguera', S, C, N, N],
  leonberger: ['Leonberger', 'Alemania', 'guarda y tiro', G, C, N, N],
  lhasa: ['Lhasa Apso', 'Tíbet', 'guarda de monasterios', S, C, K, N],
  lobero: ['Lobero irlandés', 'Irlanda', 'caza mayor', G, C, N, N],
  malamute: ['Malamute de Alaska', 'Alaska', 'tiro de trineos', G, E, K, N],
  norfolk: ['Norfolk Terrier', 'Reino Unido', 'control de roedores', S, C, N, N],
  norwich: ['Norwich Terrier', 'Reino Unido', 'control de roedores', S, E, N, N],
  otterhound: ['Otterhound', 'Reino Unido', 'caza de nutrias', G, C, N, N],
  papillon: ['Papillón', 'Francia y Bélgica', 'compañía', S, E, K, N],
  pirineos: ['Perro de montaña de los Pirineos', 'Francia', 'guarda de ganado', G, C, N, N],
  podenco: ['Podenco ibicenco', 'España', 'caza del conejo', M, E, N, N],
  redbone: ['Coonhound redbone', 'Estados Unidos', 'rastreo', G, C, N, N],
  ridgeback: ['Crestado de Rodesia', 'África austral', 'caza mayor', G, C, N, N],
  saluki: ['Saluki', 'Oriente Medio', 'caza a la carrera', M, C, N, N],
  schipperke: ['Schipperke', 'Bélgica', 'guarda y control de roedores', S, E, N, N],
  schnauzergigante: ['Schnauzer gigante', 'Alemania', 'ganado y guarda', G, C, N, N],
  schnauzermediano: ['Schnauzer mediano', 'Alemania', 'guarda y control de roedores', M, C, N, N],
  scottish: ['Terrier escocés', 'Reino Unido', 'caza en madriguera', S, E, N, N],
  sealyham: ['Sealyham Terrier', 'Reino Unido', 'caza en madriguera', S, C, N, N],
  sheltie: ['Pastor de Shetland', 'Reino Unido', 'pastoreo', S, E, N, N],
  silky: ['Silky Terrier', 'Australia', 'compañía', S, E, N, N],
  springer: ['Springer Spaniel inglés', 'Reino Unido', 'caza en matorral', M, C, N, N],
  springergales: ['Springer Spaniel galés', 'Reino Unido', 'caza en matorral', M, C, N, N],
  suizo: ['Gran boyero suizo', 'Suiza', 'tiro y ganado', G, C, N, N],
  spanielagua: ['Spaniel de agua irlandés', 'Irlanda', 'cobro en agua', G, C, N, N],
  sussex: ['Sussex Spaniel', 'Reino Unido', 'caza en matorral', M, C, N, N],
  terranova: ['Terranova', 'Canadá', 'cobro en agua y rescate', G, C, N, N],
  tibetano: ['Mastín tibetano', 'Tíbet', 'guarda', G, C, K, N],
  tibetanterrier: ['Terrier tibetano', 'Tíbet', 'compañía', M, C, K, N],
  toyterrier: ['Terrier inglés miniatura', 'Reino Unido', 'control de roedores', S, E, N, N],
  vizsla: ['Vizsla', 'Hungría', 'muestra de aves', M, C, N, N],
  walker: ['Coonhound Walker', 'Estados Unidos', 'rastreo', G, C, N, N],
  weimaraner: ['Weimaraner', 'Alemania', 'muestra y caza mayor', G, C, N, N],
  wheaten: ['Terrier irlandés de pelo suave', 'Irlanda', 'granja', M, C, N, N],
  whippet: ['Whippet', 'Reino Unido', 'caza a la carrera', M, C, N, N],
  xolo: ['Xoloitzcuintle', 'México', 'compañía', M, E, N, N],
};
const { mestizo, ...rest } = R; // orden alfabético por nombre, con «mestizo» primero
export const BREEDS = Object.fromEntries([['mestizo', mestizo], ...Object.entries(rest).sort((a, b) => a[1][0].localeCompare(b[1][0], 'es'))].map(([id, [name, origin, job, size, ears, tail, skull]]) => [id, { name, origin, job, size, ears, tail, skull }]));

// Las 130 clases de perro del modelo de visión, en su orden: 118 de ImageNet (151 a 268) y 12 razas añadidas (ml/raza12_*).
export const CLASSES = ('chihuahua chin maltes pekines shih cavalier papillon toyterrier ridgeback afgano basset beagle bloodhound bluetick coonhound walker foxhound redbone borzoi lobero '
  + 'galgoitaliano whippet podenco elkhound otterhound saluki deerhound weimaraner pitbull pitbull bedlington borderterrier kerry irlandes norfolk norwich yorkshire foxterrier lakeland sealyham '
  + 'airedale cairn australterrier dandie boston schnauzer schnauzergigante schnauzermediano scottish tibetanterrier silky wheaten westie lhasa flatcoat curly golden labrador chesapeake braco '
  + 'vizsla setter setter setter breton clumber springer springergales cocker sussex spanielagua kuvasz schipperke belga belga briard kelpie komondor bobtail sheltie '
  + 'collie border bouvier rottweiler aleman doberman pinscher suizo bernes appenzeller entlebucher boxer bullmastiff tibetano frances dane sanbernardo husky malamute husky '
  + 'dalmata affenpinscher basenji pug leonberger terranova pirineos samoyedo pomerania chow keeshond grifon corgi cardigan caniche caniche canichegrande xolo '
  + 'akita australiano bichon bulldog bullterrier cane dogo galgo granjero jack salchicha shiba').split(' ');

// Los perros grandes emiten sonidos más graves. Correlación medida en gemidos (Sibiryakova et al. 2021);
// el factor es una aproximación propia, sin calibrar: normaliza el tono al de un perro mediano.
export const PITCH = { pequeno: 0.8, mediano: 1, grande: 1.25 };

/** Probabilidades de las 130 clases → razas más parecidas y cuerpo que sugieren. Umbrales medidos (README). */
export const SURE = 0.7, SURE_BODY = 0.8;
export function guess(probs) {
  const by = {}, body = {};
  CLASSES.forEach((id, i) => { by[id] = (by[id] || 0) + probs[i]; });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, p]) => ({ id, p }));
  // El cuerpo se deduce de todas las razas parecidas a la vez: por eso también sirve con mestizos.
  for (const k in MORPH) { const v = {}; for (const id in by) v[BREEDS[id][k]] = (v[BREEDS[id][k]] || 0) + by[id]; const [a, p] = Object.entries(v).sort((x, y) => y[1] - x[1])[0]; body[k] = p >= SURE_BODY ? a : null; }
  return { top, body, sure: top[0].p >= SURE };
}
/** Con varios perros: ¿la cámara ve a otro distinto del elegido? Solo si sus razas se distinguen con claridad (umbrales en README). */
export function another(probs, dogs, current) {
  const p = (d) => (CLASSES.includes(d.breed) ? CLASSES.reduce((a, c, i) => a + (c === d.breed ? probs[i] : 0), 0) : null), me = p(current);
  if (me === null || me > 0.05) return null;
  const l = dogs.filter((d) => d.id !== current.id && p(d) > 0.35); return l.length === 1 ? l[0] : null;
}

/** Límites de lectura para mostrar a la persona. */
export function limits(d) {
  const o = [];
  if (d.tail === 'corta') o.push('Con la cola corta no se puede leer su altura: la app no la tiene en cuenta.');
  if (d.tail === 'enroscada') o.push('Lleva la cola alta por naturaleza: eso no se interpreta como alerta.');
  if (d.ears === 'caidas') o.push('Las orejas caídas dicen menos: pesan la mitad.');
  if (d.skull === 'chato') o.push('Con hocico chato, el jadeo y el blanco del ojo son habituales: pesan la mitad. Si jadea fuerte en reposo o con calor, consulta al veterinario.');
  return o;
}
