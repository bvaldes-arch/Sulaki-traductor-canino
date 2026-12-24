# Sulaki Traductor Canino 🐕

Traductor e intercomunicador en tiempo real entre perros y personas, por voz y por texto. Un mismo código da la app de KIMOS (`.kapp`) y la de Android (`.apk`).

**Versión actual: 1.3.0**

> Interpreta, no traduce palabra por palabra: no hay evidencia de que los perros tengan un idioma. No diagnostica, ni sirve para decidir si es seguro que alguien, sobre todo un niño, se acerque a un perro.

## Uso

| Pestaña | Qué hace |
|---|---|
| **Conversar** | «Escuchar» y «Mirar» funcionan a la vez: cuenta en voz alta y en texto lo que hace el perro y lo que puede significar («Luna mueve la cola y está de pie. Puede que diga…»), con su confianza y sus motivos. Tú escribes o grabas un audio, y suena como silbo propio, palabra y tono, con el gesto que debes hacer |
| **Gestos** | Marcar a mano lo que la cámara no reconoce: orejas, boca, mirada y reverencia |
| **Mis perros** | Hasta 12 perros, cada uno con su nombre, sexo, edad, raza, cuerpo, palabras y aprendizaje. La cámara o una foto dan la raza o la referencia más cercana |
| **App Android** (botón superior, solo en KIMOS) | Descargar el APK, o escanear un código QR desde el teléfono |
| **Ciencia** | En qué estudio se apoya cada regla y con qué solidez |

El perro no nace entendiendo los silbos: los aprende porque cada uno suena siempre igual, justo antes de una palabra que ya conoce.

## Cómo funciona

- **Perro → humano.** YAMNet detecta el sonido; se miden tono, ritmo y duración según el tamaño del perro. Un modelo de visión da postura, cola y movimiento. Reglas visibles lo combinan con la situación y con lo que confirmaste antes (`src/engine.js`).
- **Relato.** Cuenta los cambios, no cada cuadro. Mientras habla no escucha, así que deja al menos 6 segundos entre dos relatos de la cámara y espera si el perro está sonando (`src/relato.js`).
- **Raza y cuerpo.** El mismo modelo de visión compara al perro con las 124 razas de la lista. Si no está seguro, dice «referencia más cercana». Orejas, cola, hocico y tamaño se deducen de todas las razas parecidas, y lo dudoso no se rellena (`src/razas.js`).
- **Varios perros.** Si sus razas se distinguen, avisa cuando la cámara parece ver a otro. Nunca cambia sin preguntar.
- **Humano → perro.** Vosk transcribe la grabación en el equipo; la frase se reduce a una de 15 señales (`src/human.js`, `src/sounds.js`). La app nunca reproduce gruñidos ni ladridos.
- **Evolución.** Cada mes, una tarea busca estudios nuevos y abre un aviso; una persona decide qué cambia ([proceso](https://github.com/bvaldes-arch/Sulaki-traductor-canino/blob/main/investigacion/PROCESO.md)). La base completa está en [investigacion/INVESTIGACION.md](https://github.com/bvaldes-arch/Sulaki-traductor-canino/blob/main/investigacion/INVESTIGACION.md).

## Resultados medidos (23-12-2026)

| Tarea | Acierto | Referencia |
|---|---|---|
| Detectar que suena un perro (ESC-50, 285 clips) | 40 de 40; 1,6 % de falsas alarmas | – |
| Situación solo por sonido, 8 opciones (Barkopedia, 500 clips) | 25 % | 12,5 % azar; 19 % la más común |
| Postura por cámara, 4 opciones (24 razas no vistas) | 72 %; 87 % cuando está segura | 38 % la más común |
| Cola alta / cola baja, por cuadro (22 razas no vistas) | 84 % / 78 % cuando lo dice | – |
| Raza por foto (7.786 fotos no usadas al entrenar, de Oxford-IIIT Pet, Tsinghua Dogs y Open Images) | 80 % a la primera; 94 % entre las tres primeras; 95 % cuando dice «se parece mucho» | – |
| Cuerpo de un perro de raza desconocida (misma muestra, con su raza oculta): orejas / hocico / cola / tamaño | 86 / 93 / 82 / 57 %; cuando está segura, 93 / 96 / 91 / 75 % | 71 / 91 / 77 / 45 % la más común |
| Avisar de que la cámara ve a otro perro de distinta raza | 78 %; falso aviso en 3 de cada 10.000 comparaciones | – |
| Audio grabado → intención (72 voces sintéticas) | 93 % en limpio; 71 % con ruido fuerte | – |

**Las 12 razas añadidas en la 1.2.0** (acierto a la primera / entre las tres primeras, por foto):

| Raza | Acierto | Fotos | Raza | Acierto | Fotos |
|---|---|---|---|---|---|
| Bulldog inglés | 95 / 100 % | 63 | Terrier chileno* | 69 / 86 % | 58 |
| Teckel | 85 / 99 % | 78 | Akita* | 68 / 92 % | 53 |
| Shiba | 84 / 96 % | 140 | Jack Russell | 66 / 91 % | 116 |
| Bull Terrier | 84 / 98 % | 43 | Galgo | 64 / 92 % | 164 |
| Cane Corso | 80 / 93 % | 69 | Bichón | 63 / 88 % | 155 |
| Pastor australiano | 77 / 98 % | 124 | Dogo argentino* | 63 / 92 % | 62 |

\* Pocas fotos: validación cruzada, menos fiable. Con las fotos apartadas, Dogo da 81 % (26) y Akita 50 % (10).

**Límites de la raza:** se confunden entre sí las muy parecidas (Jack Russell y Terrier chileno, Bichón y Maltés, Galgo y Borzoi). Al competir con 12 más, las 112 razas anteriores bajan del 84 al 81 % a la primera. Con 2 razas que no conoce, el 19 % de las fotos recibió un «se parece mucho» equivocado. En Bulldog y Akita se descartaron a mano las fotos mal etiquetadas de Open Images (`ml/raza12_revision.json`). No es una prueba genética.

**Sin validar todavía:** la interpretación final con perros reales, el meneo y el ir y venir con vídeo real, y el audio con voces humanas. Por eso, solo con sonido, la confianza nunca pasa de «baja», y la app baja la suya si falla a menudo con tu perro.

## Seguridad y privacidad

- Sonido, imagen, fotos y grabaciones se analizan en el equipo y no se guardan. Al confirmar una lectura se guarda una huella numérica de 1 KB (máximo 120 por perro y 360 en total).
- En KIMOS, el modelo de dictado (38 MB) se descarga una vez de una versión fija de este repositorio y se comprueba su huella SHA-256. Es la única descarga automática; la voz nunca se envía.
- El APK lo lleva dentro y no pide permiso de internet. La página lleva una política de contenido estricta: sin código remoto ni generado al vuelo.
- En el navegador, la voz que oyes es la del sistema; algunos navegadores la generan en internet. La app prefiere una voz instalada.

## Cómo encaja en KIMOS

| Capacidad | Uso |
|---|---|
| `saveData` / `loadData` | Un documento con uno o varios perros. Lee, fusiona y escribe: dos personas pueden confirmar a la vez. Los documentos 1.0 se convierten solos |
| `shell.config` | Voz y silbos |
| `shell.documents` | Guardar versión y restaurar |
| `agent.control` | `INTERPRET_DOG`, `SAY_TO_DOG`, `SET_DOG_PROFILE` y `ADD_DOG` |
| `shell.assetUrl` | Modelos y motores en `assets/ia` (35 MB; 19 MB comprimidos en el `.kapp`) |
| Tema del host | Sin colores propios: toma la marca de la organización |

No usa `shell.records`, `shell.files`, `shell.ai` ni `shell.chat`.

## Desarrollo

```sh
npm ci && npm run build && npm test                  # dist/ y host/www/
(cd android && ./gradlew assembleRelease)             # APK (Android SDK 35)
node tools/publicar-en-kimos-packages.mjs <clon>     # copia la app a kimos-packages y crea entrega/*.kapp
npm run vigilar                                      # estudios nuevos
```

**Publicar el APK.** El botón de KIMOS apunta a `releases/latest`. Cada versión se publica como Release de este repositorio con el archivo llamado siempre `sulaki-traductor-canino.apk`, y firmado siempre con la misma clave: con otra, Android rechaza la actualización. La clave no está en el repositorio.

`ml/` guarda los programas con los que se entrenaron y midieron los modelos; los datos no se incluyen.

## Licencias

Cada modelo y motor lleva la suya en `assets/ia/LICENCIA.txt`. Antes de vender hace falta revisión legal: las fotos de entrenamiento derivan de Stanford Dogs / ImageNet, y los puntos del cuerpo se entrenaron con dog-pose (AGPL-3.0). Las 12 razas añadidas se entrenaron con fotos de Open Images (CC BY 2.0), Tsinghua Dogs (CC BY 4.0), Oxford-IIIT Pet (CC BY-SA 4.0) y una recopilación de Hugging Face marcada como MIT cuyas fuentes no se detallan. Barkopedia, EmotionalCanines y ESC-50 solo se usaron para medir.

## Historial

| Versión | Cambios |
|---|---|
| **1.3.0** | Desde KIMOS se descarga la app para Android, con botón y código QR. |
| **1.2.0** | La cámara reconoce también las 12 razas que faltaban: ya son las 124 de la lista. |
| **1.1.0** | Varios perros, raza o referencia más cercana por cámara o foto, y relato en voz alta de movimientos, gestos y sonidos. |
| **1.0.1** | El paquete de KIMOS baja de 75 a 19 MB: el modelo de dictado se descarga una sola vez, verificado. Si no se puede, la persona elige el mensaje a mano. |
| **1.0.0** | Primera versión. |
