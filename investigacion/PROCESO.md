# Cómo evoluciona Sulaki con la ciencia

La app no cambia sola. Un programa busca estudios nuevos cada mes; una persona los lee y decide.

1. **Búsqueda.** El día 3 de cada mes, `.github/workflows/vigilar-ciencia.yml` consulta Europe PMC, OpenAlex y arXiv. Abre o actualiza el aviso «Estudios nuevos por revisar» en este repositorio. A mano: `npm run vigilar`.
2. **Lectura.** Descarta por título lo que no venga al caso. Del resto, lee al menos el resumen; si va a cambiar una regla, el artículo entero.
3. **Decisión.** Una regla cambia solo si el estudio:
   - trata de perros, no de otra especie;
   - dice cuántos perros probó y con qué comparó;
   - contradice la regla actual o la concreta.
4. **Cambio.** Edita la regla en el archivo que indica el aviso y añade o corrige su fila en `src/ciencia.js`, con su solidez:
   - **alta**: varios estudios independientes o uno muy grande;
   - **media**: un estudio con comparación clara;
   - **baja**: indicio o muestra pequeña.
5. **Comprobación.** Añade una prueba en `test/`. Si cambias un modelo, mídelo con perros que no haya visto (`ml/`) y anota el resultado en `INVESTIGACION.md`, también si empeora. No se publica un modelo que acierte menos que el actual.
6. **Publicación.** Sube `REVIEWED` en `src/ciencia.js` y la versión en `manifest.json`, `src/index.js`, `README.md` y `android/app/build.gradle`.

Los avances en otras especies (ballenas, aves, delfines) sirven para métodos, no para reglas: lo que funciona con una especie no se supone en el perro.
