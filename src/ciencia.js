// Base científica de la app. Cada regla dice de dónde sale y cuánto se sostiene.
// Se revisa con `npm run vigilar` (tools/vigilar-ciencia.mjs): una persona decide qué cambia y sube REVIEWED.
export const REVIEWED = '2026-12-23';
export const GRADE = { alta: 'Bien respaldado', media: 'Respaldo parcial', baja: 'Indicio' };
// [afirmación, qué hace la app con ella, solidez, cita, DOI]
export const EVIDENCE = [
  ['Un programa que solo oye el ladrido acierta la situación el 43 % de las veces, con seis opciones.', 'Solo con sonido, la confianza nunca pasa de «baja».', 'alta', 'Molnár et al. 2008', '10.1007/s10071-007-0129-9'],
  ['Las personas reconocen la situación de un ladrido mejor que por azar; influyen el tono y la pausa entre ladridos.', 'Usa el tono y el ritmo, y resta peso a la aspereza.', 'alta', 'Pongrácz et al. 2005', '10.1037/0735-7036.119.2.136'],
  ['Los gruñidos cortos suenan a juego; los de amenaza y juego se confunden a menudo.', 'Un gruñido de juego necesita más señales. En la duda, gana «pide distancia».', 'media', 'Faragó et al. 2017', '10.1098/rsos.170134'],
  ['Cuanto más grande el perro, más graves sus gemidos.', 'Compara el tono con el esperable para su tamaño. El ajuste es aproximado.', 'media', 'Sibiryakova et al. 2021', '10.1093/cz/zoaa042'],
  ['La gente juzga la escena más que al perro.', 'Muestra siempre en qué se basa cada lectura y la segunda opción.', 'media', 'Molinaro y Wynne 2025', '10.1080/08927936.2025.2469400'],
  ['La reverencia sirve para retomar el juego tras una pausa.', 'Si la marcas, pesa mucho hacia «ganas de jugar». La cámara aún no la reconoce de forma fiable.', 'media', 'Byosiere et al. 2016', '10.1016/j.beproc.2016.02.007'],
  ['Con la cola corta, los demás perros dejan de distinguir si se mueve o no.', 'Si tu perro tiene la cola corta, no la usa para interpretar.', 'media', 'Leaver y Reimchen 2008', '10.1163/156853908783402894'],
  ['La raza explica cerca del 9 % de la conducta de cada perro.', 'La raza ajusta cómo se leen las señales, nunca el carácter. Se aprende de cada perro.', 'alta', 'Morrill et al. 2022', '10.1126/science.abk0639'],
  ['A simple vista, la raza de un perro mestizo a menudo no coincide con su ADN.', 'Al mirar un perro dice «referencia más cercana» si no está segura, y nunca lo presenta como prueba.', 'media', 'Voith et al. 2009', '10.1080/10888700902956151'],
  ['Los perros siguen el habla más despacio que nosotros.', 'Dice las palabras más lento de lo normal.', 'media', 'Déaux et al. 2024', '10.1371/journal.pbio.3002789'],
  ['Su cerebro se apoya más en las consonantes que en las vocales para separar palabras, como el nuestro.', 'Te pide palabras cortas y siempre iguales, que no suenen parecido entre sí.', 'media', 'Morvai et al. 2026', '10.1126/science.adw7709'],
  ['Los cachorros reaccionan mucho a la voz aguda; los adultos prefieren tono y palabras conocidas juntos.', 'Sube más el tono con cachorros y usa sus palabras.', 'alta', 'Ben-Aderet et al. 2017; Benjamin y Slocombe 2018', '10.1007/s10071-018-1172-4'],
  ['Las notas cortas repetidas activan al perro; las largas y continuas lo frenan.', 'Los silbos de «ven» o «a jugar» son cortos y suben; los de «quieto» y «calma», largos.', 'media', 'McConnell 1990', '10.1016/s0003-3472(05)80954-6'],
  ['Perros entrenados responden a palabras grabadas en botones, aunque no vean a su dueño.', 'Puede decir por ti las palabras que tu perro ya conoce.', 'media', 'Bastos et al. 2024', '10.1371/journal.pone.0307189'],
];
