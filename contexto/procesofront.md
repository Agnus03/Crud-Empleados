# Proceso de desarrollo — Frontend (React)

## Objetivo
Aplicación web para la gestión de clientes que consume el API REST del backend.
Funcionalidades: crear, consultar, editar y eliminar clientes.

## Stack
- React 18/19
- Vite
- Bootstrap 5
- Fetch API (sin librerías externas de HTTP)

## Estructura
frontend/
├── package.json
├── vite.config.js          (proxy /api → http://localhost:8080)
└── src/
    ├── main.jsx
    ├── App.jsx             (orquestación y estado general)
    ├── services/clienteApi.js
    ├── components/ClienteForm.jsx
    ├── components/ClienteList.jsx
    └── components/Alerta.jsx

## Servicios (clienteApi.js)
- listarClientes()
- obtenerCliente(id)
- crearCliente(datos)
- actualizarCliente(id, datos)
- eliminarCliente(id)

## Componentes
- App: maneja estado de clientes, formulario y mensajes
- ClienteList: tabla con columnas del cliente y acciones Editar/Eliminar
- ClienteForm: modal/formulario para crear y editar (validación de campos), con campo departamento (input) y estadoCivil (select: Soltero/Casado/Otro)
- Alerta: mensajes de éxito y error (respuestas del backend)

## Flujo de la UI
1. Al cargar, GET /api/clientes → tabla (incluye columnas departamento y estadoCivil)
2. Botón "Nuevo cliente" → modal vacío → POST → refresca lista
3. Botón "Editar" → modal con datos → PUT /{id} → refresca lista
4. Botón "Eliminar" → confirmación → DELETE /{id} → refresca lista
5. Errores del backend se muestran en Alerta

## Integración con backend
- Vite proxy: /api → localhost:8080 (evita problemas de CORS en desarrollo)
- CorsConfig en backend como respaldo

## Pasos de desarrollo (paso a paso)

1. **Proyecto** — crear `frontend/` con Vite + React (`npm create vite`), estructura base main.jsx + App.jsx.

2. **Dependencias** — instalar Bootstrap 5 (`npm install bootstrap`). Importar su CSS en main.jsx. Añadir iconos con Bootstrap Icons.

3. **Servicio API** — crear `src/services/clienteApi.js` con `fetch` a `/api/clientes`: `listarClientes()`, `obtenerCliente(id)`, `crearCliente(datos)`, `actualizarCliente(id, datos)`, `eliminarCliente(id)`. Manejo de errores con la respuesta del backend.

4. **Proxy** — configurar `vite.config.js` con proxy `/api` → `http://localhost:8080` para evitar CORS en desarrollo.

5. **Componente Alerta** — crear `components/Alerta.jsx` para mostrar mensajes de éxito y error.

6. **Componente ClienteList** — crear `components/ClienteList.jsx`: tabla Bootstrap con las columnas del cliente y botones Editar/Eliminar.

7. **Componente ClienteForm** — crear `components/ClienteForm.jsx`: modal/formulario para crear (vacío) y editar (prellenado), con validación de campos obligatorios en el front.

8. **Orquestación** — en `App.jsx`: cargar clientes al montar, manejar estado (lista, cliente en edición, modal abierto, mensajes) y conectar formulario+tabla+alerta.

9. **Verificación** — `npm install`, `npm run dev` (http://localhost:5173), probar el CRUD completo contra el backend y validar datos en MongoDB Compass. Producción: `npm run build`.

## Verificación
- npm install
- npm run dev (http://localhost:5173)
- Probar flujo completo CRUD contra el backend en ejecución
- Construcción de producción: npm run build
