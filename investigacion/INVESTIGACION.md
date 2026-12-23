# El perro y el humano: base científica de Sulaki Traductor Canino

Revisado el 23 de diciembre de 2026. Cómo se actualiza: [PROCESO.md](PROCESO.md).

## Resumen: qué se puede traducir y qué no

**Se puede interpretar el estado probable de un perro (alerta, juego, miedo, petición). No se puede traducir su «idioma» palabra por palabra, porque no hay evidencia de que exista uno.** Ninguna tecnología actual lo hace, y prometerlo expondría el producto.

- **Perro → humano:** es viable como interpretación con nivel de confianza, si se combinan sonido, gestos y situación. Solo con sonido, el acierto es bajo.
- **Humano → perro:** es viable reducir la frase a una palabra que el perro ya conoce, con el tono adecuado y un gesto que haga la persona.
- **Ventaja posible:** aprender de cada perro. La raza explica cerca del 9 % de la conducta, así que la mejora depende de los datos de cada animal.

La primera versión de la app, Sulaki Traductor Canino 1.0.0, aplica estas conclusiones. Se instala en KIMOS como .kapp y en teléfonos Android como APK, con el mismo código.

## Origen, domesticación y adopción como mascota

El perro es el primer animal doméstico: convivía con humanos hace al menos 15.800 años, antes de la agricultura. Esa historia compartida explica por qué sus señales son en parte legibles para nosotros.

- **Origen genético.** El análisis de [72 genomas de lobos antiguos](https://pmc.ncbi.nlm.nih.gov/articles/PMC9279150) muestra que los perros se parecen más a los lobos antiguos del este de Eurasia. Los de Oriente Próximo y África deben hasta la mitad de su ascendencia a otra población. La población exacta de la que salieron sigue sin localizarse.
- **Evidencia más antigua.** Dos trabajos de 2026 identificaron por ADN perros en [Pınarbaşı (Turquía, \~15.800 años) y Gough’s Cave (Reino Unido, \~14.300 años)](https://www.ox.ac.uk/news/2026-03-25-oldest-genetic-evidence-domestic-dogs-identified-europe-and-t-rkiye). En Pınarbaşı los alimentaban con pescado y los enterraban a propósito.
- **De trabajador a compañero.** Casi todas las razas actuales son [una creación del siglo XIX](https://www.scientificamerican.com/article/dogs-personalities-arent-determined-by-their-breed/), seleccionadas sobre todo por su aspecto.
- **La raza predice poco.** Explica cerca del [9 % de la variación de conducta](https://pubmed.ncbi.nlm.nih.gov/35482869/) entre individuos. La app debe calibrarse con cada perro, no con su raza.

### Presencia actual

En la [encuesta GfK de 22 países](https://nielseniq.com/global/en/insights/report/2016/mans-best-friend-global-pet-ownership-and-feeding-trends/) (trabajo de campo de 2015, población en línea), un tercio tenía perro. Latinoamérica encabezaba la lista: Argentina 66 %, México 64 % y Brasil 58 %. En México, la encuesta de bienestar de INEGI de 2021 contó [43,8 millones de perros en hogares](https://www.dogster.com/statistics/how-many-dogs-are-there-statistics/), según una fuente secundaria.

La mayoría de los perros del mundo no vive como mascota: de unos 700 millones, cerca del [75 % deambula libre](https://pmc.ncbi.nlm.nih.gov/articles/PMC12312879/).

### Del lobo al perro doméstico

- **Linajes tempranos.** Con 27 genomas antiguos, hace 11.000 años ya había [al menos cinco linajes de perros](https://doi.org/10.1126/science.aba9572).
- **Variedad anterior a las razas.** En [643 cráneos de los últimos 50.000 años](https://doi.org/10.1126/science.adt0995), la forma propia del perro aparece hace unos 11.000 años. Había gran diversidad milenios antes de los criadores del siglo XIX.
- **Primero cambió la conducta.** Un estudio de 2026 con dos conjuntos de 1.987 y 722 perros halló [selección temprana y compartida entre linajes](https://doi.org/10.1093/molbev/msag267) hacia menos agresión al dueño y menos miedo no social.
- **Adaptación a vivir con nosotros.** Los perros de refugio que [elevan más la ceja interna](https://doi.org/10.1371/journal.pone.0082686) se adoptan antes.

## Las razas: qué cambian y qué no

La raza cambia el cuerpo con el que un perro se expresa mucho más que su carácter. En 18.385 perros, 2.155 de ellos con genoma, la raza explicó [cerca del 9 % de la conducta individual](https://doi.org/10.1126/science.abk0639). Hoy se reconocen [unas 400 razas, con cruces frecuentes en su historia](https://doi.org/10.1016/j.celrep.2017.03.079).

| Rasgo del cuerpo | Qué altera | Qué hace la app |
| --- | --- | --- |
| Tamaño | En 20 perros de 3,5 a 70 kg, [a más peso, gemidos más graves](https://doi.org/10.1093/cz/zoaa042) | Compara el tono con el de su tamaño; el factor es propio y aproximado |
| Cola corta o amputada | Ante 492 perros, un modelo de cola corta [dejó de comunicar si la movía](https://doi.org/10.1163/156853908783402894) | No usa la cola para interpretar |
| Cola enroscada | Va alta por anatomía (criterio propio, sin estudio que lo mida) | «Cola alta» no cuenta como alerta |
| Orejas caídas | Su posición se ve peor (criterio propio) | Pesan la mitad |
| Hocico chato | Jadeo y ojos más visibles por anatomía (criterio propio) | Esas señales pesan la mitad |

La lista de 124 razas de la app trae origen, función original y cuerpo típico. Son datos de cultura general canina, no de un estudio, y la persona puede corregirlos. La app no atribuye carácter a ninguna raza.

## El vínculo humano–perro

El vínculo tiene base biológica medible, y la mirada es su canal principal.

- **Oxitocina.** Cuando perro y dueño se miran, [sube la oxitocina en ambos](https://www.sciencenews.org/article/gazing-deeply-your-dog%E2%80%99s-eyes-unleashes-chemical-attraction); en lobos criados por humanos no ocurre. Otros autores consideran [prematuro atribuirlo a la domesticación](https://pmc.ncbi.nlm.nih.gov/articles/PMC4663257), porque solo se probaron adultos.
- **Una cara hecha para nosotros.** Los perros tienen un músculo que [eleva la ceja interna](https://pubmed.ncbi.nlm.nih.gov/31209036/) y que en los lobos falta casi por completo. Lo usan más y con más intensidad.
- **Ladrar más que el lobo.** Los lobos [ladran poco y sobre todo ante amenazas](https://aggietranscript.faculty.ucdavis.edu/vocal-communication-in-the-domestic-dog/); el perro ladra en muchas más situaciones. No hay consenso sobre el porqué: hay quien lo ve como [conducta de acoso colectivo a intrusos](https://about.illinoisstate.edu/vfdouga/files/2020/10/Barking_and_mobbing_coppinger_2009.pdf) y quien lo ve dirigido a humanos.

## Cómo se comunica el perro: sonidos y gestos

El perro no habla con palabras: emite señales de estado, y una misma señal cambia de sentido según la situación y el resto del cuerpo.

### Sonidos

El [tono del ladrido pesa más que su aspereza](https://www.psychologytoday.com/us/blog/canine-corner/201510/do-dog-barks-signal-emotional-information-humans) cuando una persona lo interpreta: los graves suenan agresivos; los agudos y tonales, a miedo o desesperación. El intervalo entre ladridos también influye.

| Sonido | Qué puede indicar | Qué lo desambigua |
| --- | --- | --- |
| Ladrido | Aviso, petición, juego, soledad. Los dirigidos a extraños son [más largos y graves](https://pmc.ncbi.nlm.nih.gov/articles/PMC6116041/) | Tono, ritmo y situación |
| Gruñido | Sobre todo advertencia, pero [también juego](https://pmc.ncbi.nlm.nih.gov/articles/PMC5451822) | Duración: los cortos se perciben como más juguetones |
| Gemido | [Estrés, saludo o petición de atención](https://pmc.ncbi.nlm.nih.gov/articles/PMC6116041/); a veces [dolor](https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-information/recognizing-pain-dogs) | Si es repentino o aparece al tocarlo |
| Aullido | [Cohesión del grupo](https://pmc.ncbi.nlm.nih.gov/articles/PMC6116041/) | Si está sin compañía |
| Jadeo de juego | [Juego](https://caninewelfare.centers.purdue.edu/resource/dog-laughter-recorded-playback-reduces-stress-related-aggression-in-shelter-dogs); evidencia limitada | Postura suelta |

### Gestos

Significados según la revisión [Communication in Dogs](https://pmc.ncbi.nlm.nih.gov/articles/PMC6116041/) (2018):

| Señal | Lectura |
| --- | --- |
| Cola alta | Confianza, activación o disposición a acercarse |
| Cola baja o entre las patas | Miedo, ansiedad o apaciguamiento |
| Cola que se mueve más hacia su derecha / izquierda | Estímulo positivo / negativo; [solo se aprecia analizando vídeo](https://www.nature.com/news/2007/070319/full/news070319-6.html) |
| Orejas hacia delante | Interés y atención |
| Orejas pegadas hacia atrás | Miedo o respuesta defensiva |
| Relamerse, apartar la mirada | Apaciguamiento |
| Mirada fija | Amenaza |
| Blanco del ojo visible | Estrés o conflicto |
| Pelo del lomo erizado | Miedo, sorpresa, agresión o estrés |
| Pata delantera levantada | Incertidumbre |

La reverencia de juego (pecho abajo, trasero arriba) también está en la app. Es conocimiento etológico general: esa revisión no la trata.

### Movimiento

- **Mover la cola no siempre es alegría.** Cada perro tiene [un patrón propio y estable, que se inclina a la derecha con la familiaridad](https://doi.org/10.1016/j.isci.2022.104747). La app lo trata como señal débil de activación.
- **La reverencia** se usa sobre todo para [retomar el juego tras una pausa](https://doi.org/10.1016/j.beproc.2016.02.007).

### Cuánto acertamos las personas

Con gruñidos, 40 adultos acertaron el contexto el [63 % de las veces](https://pmc.ncbi.nlm.nih.gov/articles/PMC5451822), frente a un 33 % por azar: 81 % en juego, 60 % defendiendo comida y 50 % en amenaza. Con vídeo, la gente [juzga la situación más que al perro](https://news.asu.edu/20250311-science-and-technology-think-you-understand-your-dog-dont-be-so-sure). Por eso la app muestra siempre en qué se basa.

## Qué entiende el perro de nosotros

El perro entiende palabras sueltas, tono y gestos, no frases. El sentido humano → perro debe, por tanto, reducir el mensaje.

- **Vocabulario.** Los dueños de 165 perros informaron de una media de [89 palabras o frases](https://www.dal.ca/news/2022/01/19/dog-language-study.html) a las que su perro responde, entre 15 y 215. Es lo que creen los dueños, no una prueba directa.
- **Significado.** Con electroencefalografía, su cerebro reacciona distinto si el objeto [no coincide con la palabra oída](https://www.eurekalert.org/news-releases/1037756).
- **Palabra y tono juntos.** En 13 perros, las zonas de recompensa respondieron [solo cuando elogio y entonación coincidían](https://www.nature.com/articles/nature.2016.20514).
- **Voz aguda.** Los cachorros [reaccionan mucho al habla aguda](https://pmc.ncbi.nlm.nih.gov/articles/PMC5247504). En adultos el efecto aparece cuando [tono y contenido son relevantes](https://link.springer.com/10.1007/s10071-018-1172-4).
- **Voces grabadas.** Perros entrenados respondieron bien a palabras como «jugar» o «fuera», [dichas por su dueño o por un botón](https://pmc.ncbi.nlm.nih.gov/articles/PMC11355551/). Esto respalda que un teléfono pueda transmitir palabras ya aprendidas.

- **Ritmo.** El cerebro del perro sigue [un habla más lenta que la nuestra](https://doi.org/10.1371/journal.pbio.3002789), y nosotros ya frenamos al hablarle.
- **Consonantes.** Un estudio de 2026 halló que separa palabras [apoyándose más en las consonantes que en las vocales](https://doi.org/10.1126/science.adw7709), como las personas.
- **Silbos.** Las notas cortas repetidas elevan la actividad y las largas la reducen. Es el trabajo clásico de [McConnell (1990)](https://doi.org/10.1016/s0003-3472(05)80954-6), consultado a través de una revisión posterior.
- **Señalar.** En 2026, los perros siguieron el gesto de señalar [apenas por encima del azar](https://doi.org/10.1177/17470218261500300). Por eso la app no lo usa como señal principal.

## Estado del arte en IA y límites

La IA supera al azar al clasificar ladridos, pero por poco margen y con pocos perros.

- **2008.** Con más de 6.000 ladridos de 14 perros, un programa acertó [la situación el 43 % de las veces y el individuo el 52 %](https://www.eurekalert.org/news-releases/858532), con seis situaciones posibles.
- **2024.** Un modelo de voz humana adaptado a 74 perros llegó al [62 % en contexto](https://arxiv.org/abs/2404.18739v1), frente al 56 % de responder siempre lo más común.
- **2025.** Aparecieron datos abiertos como [Barkopedia](https://huggingface.co/datasets/ArlingtonCL2/Barkopedia_Dog_Act_Env) (12.480 clips de entrenamiento) y [EmotionalCanines](https://huggingface.co/datasets/ArlingtonCL2/BarkopediaDogEmotionClassification_Data).

### Mediciones propias para la app

Hechas el 23 de diciembre de 2026 con datos públicos.

| Tarea | Acierto | Referencia | Datos de prueba |
| --- | --- | --- | --- |
| Detectar que suena un perro | 40 de 40 clips; 1,6 % de falsas alarmas | – | ESC-50: 40 clips de perro y 245 de otros sonidos |
| Situación, solo por sonido (8 opciones) | 25 % | 12,5 % azar; 19 % la más común | Barkopedia, 500 clips |
| Nivel de activación, solo por sonido (3 opciones) | 42 % | 33 % azar | EmotionalCanines, 200 clips de perros nuevos |
| Emoción positiva o negativa, solo por sonido (3 opciones) | 41 % | 33 % azar | EmotionalCanines, los mismos 200 clips |
| Postura por cámara (4 opciones) | 72 % | 38 % la más común | DogPoseCV, 4.117 fotos de 24 razas no vistas |
| Postura, cuando el modelo está seguro | 87 % | – | El 60 % de esas mismas fotos |
| «Cola alta» por cámara, en un cuadro | 84 % de las veces que lo dice | – | dog-pose, 1.769 fotos de 22 razas no vistas; se pronuncia en un 36 % de las que tienen cola visible |
| «Cola baja» por cámara, en un cuadro | 78 % de las veces que lo dice | – | Las mismas fotos |
| Reverencia por cámara | 1 correcta de 5 | – | Descartada: la marca la persona |
| Falsas alarmas de «mueve la cola» | 0 de 25 | – | Fotos fijas con temblor simulado; falta probar con vídeo de perros reales |
| Audio de la persona → intención | 67 de 72 (93 %) | – | 72 grabaciones sintéticas: 18 frases, 4 voces |
| Lo mismo con ruido (8 dB) | 51 de 72 (71 %) | – | Las mismas, con ruido blanco |

El detector pierde más con audio doméstico difícil: a ese umbral reconoció el 67 % de los clips de entrenamiento de Barkopedia. Las etiquetas de situación de Barkopedia las generó en origen un modelo de IA y se revisaron a mano, así que parte del error puede venir de ellas.

**Consecuencia:** la app no incluye un clasificador de emociones entrenado. Usa modelos para detectar el sonido y la postura, y reglas visibles para interpretarlos. Esa interpretación final aún no se ha validado con perros reales.

## De la evidencia al diseño de la app

Cada función de la app responde a un hallazgo.

| Hallazgo | Decisión en la app |
| --- | --- |
| El sonido solo es ambiguo | La confianza nunca pasa de «baja» sin gesto, situación o historial del perro |
| La situación cambia el sentido | Selector «¿Qué está pasando?» con 11 situaciones |
| Los gestos desambiguan | La cámara detecta postura, altura de la cola y movimiento; orejas, boca y reverencia las marca la persona |
| Las personas sobreinterpretan | Muestra en qué se basa y la segunda opción posible |
| Cada perro es distinto | «Acertó» o «Era otra cosa» ajusta las lecturas siguientes de ese perro |
| El perro entiende palabras sueltas | La frase se reduce a una de 15 señales, con las palabras propias del perro |
| Los cachorros atienden más a la voz aguda | El tono cambia con la edad y con la intención |
| Confundir una amenaza es peligroso | Ante duda razonable gana «pide distancia», y la app nunca reproduce gruñidos |

### Cómo funciona en tiempo real

1. El micrófono analiza casi un segundo de audio cada medio segundo.
2. Un modelo ([YAMNet](https://github.com/tensorflow/models/tree/master/research/audioset/yamnet)) decide si suena un perro.
3. Al terminar el sonido, mide tono, aspereza, duración y ritmo.
4. Combina sonido, gestos, situación e historial, y dice el resultado en voz alta.
5. En sentido contrario, transcribe la voz humana, elige la señal y la pronuncia con el tono adecuado.

El sonido y la imagen del perro se procesan en el equipo. Al confirmar una lectura se guarda una huella numérica del sonido, no la grabación. La grabación de la persona también se transcribe en el equipo, con [Vosk](https://alphacephei.com/vosk/), y no se guarda.

## Hoja de ruta, riesgos y validación

El siguiente paso es medir la app con perros reales antes de añadir funciones.

1. **Piloto.** Unos 20 o 30 perros en casa durante varias semanas, con las respuestas «Acertó / Era otra cosa» y vídeo revisado por un etólogo que no vea la lectura de la app.
2. **Criterio para avanzar.** Que la app acierte más que una regla que solo mire la situación marcada. Si no la supera, el sonido no aporta valor.
3. **Modelo propio.** Entrenar con datos consentidos del piloto, separando siempre los perros de entrenamiento y de prueba.
4. **Gestos automáticos.** Etiquetar vídeo real de meneo, reverencia, orejas y boca, y medir ahí lo que hoy solo se probó con fotos.
5. **Publicación.** Firma propia, política de privacidad y ficha de Google Play.

### Riesgos

| Riesgo | Medida |
| --- | --- |
| Mordedura por una lectura errónea | Prioridad a «pide distancia»; no usar la app para decidir si un niño puede acercarse |
| Retrasar una visita al veterinario | «Posible malestar» recomienda consultar y aclara que no es un diagnóstico |
| Publicidad engañosa | Decir «interpreta», no «traduce exactamente lo que dice» |
| Licencias | EmotionalCanines prohíbe el uso comercial; solo se usó para medir. ESC-50 y el origen de las fotos de postura (Stanford Dogs / ImageNet) deben pasar una revisión legal antes de vender, igual que dog-pose (AGPL-3.0), con el que se entrenaron los puntos del cuerpo |

## Fuentes

Cada dato enlaza su fuente en el texto. De dos artículos se consultó la página completa ([Communication in Dogs](https://pmc.ncbi.nlm.nih.gov/articles/PMC6116041/) y [gruñidos, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5451822)). Del resto se usaron resúmenes, extractos o notas de prensa obtenidos por buscador: conviene leer el original antes de citarlos en material público. Los estudios enlazados por DOI se consultaron por su resumen en Europe PMC u OpenAlex; de unos pocos solo estaba disponible el título.
