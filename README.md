# PULSO — aplicación de rutinas y progreso

PULSO es una aplicación web responsive para organizar actividades, configurar avisos, evaluar manualmente el cumplimiento de 0 a 100 y consultar estadísticas.

> El nombre PULSO es provisional y puede cambiarse. El logotipo utilizado es la imagen proporcionada por el usuario (`public/logo.jpg`).

## Requisitos

- Node.js 18 o superior
- npm
- Git (para subir el proyecto a GitHub)

## Ejecutar en tu computadora

1. Descarga e instala Node.js desde https://nodejs.org/
2. Descomprime este proyecto.
3. Abre una terminal dentro de la carpeta `pulso-app`.
4. Ejecuta:

```bash
npm install
npm run dev
```

5. Abre en el navegador la dirección que indique Vite (normalmente `http://localhost:5173`).

## Crear la versión de producción

```bash
npm run build
npm run preview
```

El sitio listo para publicar se genera en la carpeta `dist/`.

## Subir a GitHub

Crea un repositorio vacío en GitHub. Después, desde la terminal dentro de la carpeta del proyecto:

```bash
git init
git add .
git commit -m "Primera versión de PULSO"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
git push -u origin main
```

Reemplaza la URL por la de tu repositorio.

## Publicar gratis con GitHub Pages

La opción más sencilla para este proyecto es Vercel o Netlify porque detectan Vite automáticamente:

- Build command: `npm run build`
- Output directory: `dist`

También puedes usar GitHub Pages configurando `base` en `vite.config.js` según el nombre del repositorio.

## Funciones incluidas

- Inicio con resumen del día y actividades.
- Crear, editar y eliminar actividades.
- Categorías, horarios y selección de días.
- Preferencias de alarma por actividad: inicio, final, ambas o ninguna.
- Preferencia de sonido y notificación por actividad.
- Evaluación manual 0–100. La opción 0 está dentro del evaluador.
- Revisión manual de actividades pendientes.
- Cierre diario configurable y revisión automática mientras la app está abierta.
- Promedio por actividad y promedio por categoría.
- Tutorial integrado.
- Ocho colores con variantes estándar, clara y oscura.
- Tema claro u oscuro.
- Guardado local en el navegador mediante `localStorage`.
- Diseño adaptable a móvil y escritorio.
- Logotipo proporcionado, conservado en `public/logo.jpg`.

## Límites importantes de esta versión

Esta es una primera versión frontend. Los datos se guardan en el navegador donde se usa la aplicación; no hay cuentas ni sincronización entre dispositivos.

Las notificaciones del navegador requieren permiso. Los recordatorios y el cierre automático funcionan mientras la página está abierta; los navegadores pueden suspender pestañas en segundo plano. Para alarmas fiables con la aplicación cerrada se necesita una app móvil nativa o una arquitectura PWA/notificaciones push más completa.

El historial de estadísticas todavía se limita a las evaluaciones del día actual en los resúmenes visibles. Para producción conviene añadir una base de datos, autenticación, historial diario, zona horaria por usuario, pruebas y gestión de notificaciones del sistema.

## Estructura

```text
pulso-app/
├── public/
│   └── logo.jpg
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── index.html
├── package.json
└── README.md
```
