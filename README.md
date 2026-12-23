# Sulaki Traductor Canino 🐕

Traductor e intercomunicador en tiempo real entre perros y personas, por voz y por texto. Un mismo código da la app de KIMOS (`.kapp`) y la de Android (`.apk`).

**Versión actual: 1.0.1**

> Interpreta, no traduce palabra por palabra: no hay evidencia de que los perros tengan un idioma. No diagnostica, ni sirve para decidir si es seguro que alguien, sobre todo un niño, se acerque a un perro.

## Uso

| Pestaña | Qué hace |
|---|---|
| **Conversar** | «Escuchar» y «Mirar» funcionan a la vez: dice en voz alta y en texto cómo está el perro, con su confianza y sus motivos. Tú escribes o grabas un audio, y suena como silbo propio, palabra y tono, con el gesto que debes hacer |
| **Gestos** | Marcar a mano lo que la cámara no reconoce: orejas, boca, mirada y reverencia |
| **Mi perro** | Nombre, edad, raza y cuerpo, palabras que ya conoce, y cuánto acierta la app con él |
| **Ciencia** | En qué estudio se apoya cada regla y con qué solidez |

El perro no nace entendiendo los silbos: los aprende porque cada uno suena siempre igual, justo antes de una palabra que ya conoce.

## Cómo funciona

- **Perro → humano.** YAMNet detecta el sonido; se miden tono, ritmo y duración según el tamaño del perro. Un modelo de visión da postura, cola y movimiento. Reglas visibles lo combinan con la situación y con lo que confirmaste antes (`src/engine.js`).
- **Humano → perro.** Vosk transcribe la grabación en el equipo; la frase se reduce a una de 15 señales (`src/human.js`, `src/sounds.js`). La app nunca reproduce gruñidos ni ladridos.
- **Evolución.** Cada mes, una tarea busca estudios nuevos y abre un aviso; una persona decide qué cambia ([proceso](https://github.com/bvaldes-arch/Sulaki-traductor-canino/blob/main/investigacion/PROCESO.md)). La base completa está en [investigacion/INVESTIGACION.md](https://github.com/bvaldes-arch/Sulaki-traductor-canino/blob/main/investigacion/INVESTIGACION.md).

## Resultados medidos (23-12-2026)

| Tarea | Acierto | Referencia |
|---|---|---|
| Detectar que suena un perro (ESC-50, 285 clips) | 40 de 40; 1,6 % de falsas alarmas | – |
| Situación solo por sonido, 8 opciones (Barkopedia, 500 clips) | 25 % | 12,5 % azar; 19 % la más común |
| Postura por cámara, 4 opciones (24 razas no vistas) | 72 %; 87 % cuando está segura | 38 % la más común |
| Cola alta / cola baja, por cuadro (22 razas no vistas) | 84 % / 78 % cuando lo dice | – |
| Audio grabado → intención (72 voces sintéticas) | 93 % en limpio; 71 % con ruido fuerte | – |

**Sin validar todavía:** la interpretación final con perros reales, el meneo y el ir y venir con vídeo real, y el audio con voces humanas. Por eso, solo con sonido, la confianza nunca pasa de «baja», y la app baja la suya si falla a menudo con tu perro.

## Seguridad y privacidad

- Sonido, imagen y grabaciones se analizan en el equipo y no se guardan. Al confirmar una lectura se guarda una huella numérica de 1 KB (máximo 120 por perro).
- En KIMOS, el modelo de dictado (38 MB) se descarga una vez de una versión fija de este repositorio y se comprueba su huella SHA-256. Es la única descarga; la voz nunca se envía.
- El APK lo lleva dentro y no pide permiso de internet. La página lleva una política de contenido estricta: sin código remoto ni generado al vuelo.
- En el navegador, la voz que oyes es la del sistema; algunos navegadores la generan en internet. La app prefiere una voz instalada.

## Cómo encaja en KIMOS

| Capacidad | Uso |
|---|---|
| `saveData` / `loadData` | Un documento por perro. Lee, fusiona y escribe: dos personas pueden confirmar a la vez |
| `shell.config` | Voz y silbos |
| `shell.documents` | Guardar versión y restaurar |
| `agent.control` | `INTERPRET_DOG`, `SAY_TO_DOG` y `SET_DOG_PROFILE` |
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

`ml/` guarda los programas con los que se entrenaron y midieron los modelos; los datos no se incluyen.

## Licencias

Cada modelo y motor lleva la suya en `assets/ia/LICENCIA.txt`. Antes de vender hace falta revisión legal: las fotos de entrenamiento derivan de Stanford Dogs / ImageNet, y los puntos del cuerpo se entrenaron con dog-pose (AGPL-3.0). Barkopedia, EmotionalCanines y ESC-50 solo se usaron para medir.

## Historial

| Versión | Cambios |
|---|---|
| **1.0.1** | El paquete de KIMOS baja de 75 a 19 MB: el modelo de dictado se descarga una sola vez, verificado. Si no se puede, la persona elige el mensaje a mano. |
| **1.0.0** | Primera versión. |
