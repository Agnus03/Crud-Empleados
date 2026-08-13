const BASE_URL = '/api/clientes'

async function peticion(url, opciones = {}) {
  const respuesta = await fetch(url, opciones)
  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => null)
    const error = new Error(cuerpo?.mensaje || `Error ${respuesta.status}`)
    error.status = respuesta.status
    error.errores = cuerpo?.errores || null
    throw error
  }
  if (respuesta.status === 204) {
    return null
  }
  return respuesta.json()
}

const opcionesJson = (metodo, datos) => ({
  method: metodo,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(datos),
})

export const listarClientes = () => peticion(BASE_URL)

export const obtenerCliente = (id) => peticion(`${BASE_URL}/${id}`)

export const crearCliente = (datos) => peticion(BASE_URL, opcionesJson('POST', datos))

export const actualizarCliente = (id, datos) => peticion(`${BASE_URL}/${id}`, opcionesJson('PUT', datos))

export const eliminarCliente = (id) => peticion(`${BASE_URL}/${id}`, { method: 'DELETE' })
