# KinesIA móvil — comparación honesta con la ficha técnica

Este proyecto parte de `KinesIA_FRESCA_SDK58_EXPO_GO (1).zip`. Se mantiene la aplicación móvil **Expo Go SDK 58**, el diseño blanco/café y las funciones anteriores.

## Funciones implementadas en este proyecto

- Acceso local con roles **paciente / entrenador / administrador**.
- Gestión de usuarios por administrador: alta, edición, rol, entrenador asignado, restablecimiento de clave **local**.
- Gestión de pacientes: alta, edición, baja, foto; un entrenador ve sus pacientes asignados.
- Rutinas: catálogo con nombre, descripción, ángulo objetivo, foto y video locales; no se pueden eliminar si ya tienen sesiones.
- Sesiones: fecha, repeticiones, precisión y observaciones, guardadas en el teléfono.
- Estadísticas: total de sesiones, precisión promedio, última sesión y rutina más usada.
- Catálogo de 58 alimentos y siete categorías, filtro y búsqueda.
- **Algoritmo genético** en JavaScript (`data/genetic.cjs`) para ordenar propuestas de cinco comidas: población de 40, 65 generaciones, selección por torneo, cruce de un punto con probabilidad 0.85, mutación con probabilidad 0.20 y elitismo de dos individuos. La aptitud maximiza variedad y distribución de grupos de alimentos. Historial local de planes.
- Cambio de tema claro/oscuro, solicitado adicionalmente.
- 16 pruebas unitarias automáticas (`npm test`).

## Diferencias que NO se pueden presentar como cumplidas

La ficha técnica original describe **una página web en Azure**, no una app móvil. Esta versión no tiene API remota, autenticación JWT, bcrypt en servidor, PostgreSQL Azure, Azure Functions, Azure Blob Storage, URLs firmadas, CI/CD ni despliegue automático web. Las cuentas son de prueba y la validación de contraseñas es **solo local**. No debe utilizarse como sistema clínico de producción ni almacenar datos confidenciales reales.

El algoritmo de alimentación **no calcula calorías personalizadas según peso**: produce propuestas educativas de variedad, no dietas.

Para obtener sincronización en la nube y permisos seguros debe desarrollarse y configurar un backend HTTPS, preferentemente reutilizando la API de la aplicación web original y sus recursos Azure. Esa integración no está simulada aquí.
