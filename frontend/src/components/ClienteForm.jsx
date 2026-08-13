import { useCallback, useMemo, useState } from 'react'
import { CIUDADES_POR_DEPARTAMENTO, DEPARTAMENTOS } from '../data/colombia'

const INICIAL = {
  tipoDocumento: 'CC',
  numeroDocumento: '',
  nombres: '',
  apellidos: '',
  fechaNacimiento: '',
  genero: 'Masculino',
  telefono: '',
  correoElectronico: '',
  direccion: '',
  departamento: '',
  ciudad: '',
  estadoCivil: 'Soltero',
  estado: 'Activo',
}

const OBLIGATORIOS = [
  'numeroDocumento',
  'nombres',
  'apellidos',
  'fechaNacimiento',
  'telefono',
  'correoElectronico',
  'direccion',
  'departamento',
  'ciudad',
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DOC_RE = /^[1-9]\d{5,9}$/
const TEL_RE = /^3\d{9}$/
const PASAPORTE_RE = /^[A-Z0-9]{9,}$/

const esPasaporte = (tipo) => tipo === 'PA'

function soloDigitos(valor, max = 10) {
  return String(valor || '')
    .replace(/\D/g, '')
    .slice(0, max)
}

function sanearDocumento(valor, tipo) {
  if (esPasaporte(tipo)) {
    return String(valor || '')
      .replace(/\s+/g, '')
      .toUpperCase()
      .slice(0, 15)
  }
  return soloDigitos(valor)
}

function Field({ nombre, etiqueta, tipo = 'text', value, error, onChange, span, hint, children, inputProps }) {
  return (
    <div className={`field${span ? ` span-${span}` : ''}${error ? ' is-invalid' : ''}`}>
      <label htmlFor={nombre}>{etiqueta}</label>
      {children || (
        <input
          id={nombre}
          type={tipo}
          name={nombre}
          value={value || ''}
          onChange={onChange}
          autoComplete="off"
          {...inputProps}
        />
      )}
      {error ? <span className="error">{error}</span> : null}
      {!error && hint ? <span className="hint">{hint}</span> : null}
    </div>
  )
}

export default function ClienteForm({ cliente, guardando, onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(() => {
    if (!cliente) return { ...INICIAL }
    return {
      ...INICIAL,
      ...cliente,
      correoElectronico: (cliente.correoElectronico || '').toLowerCase(),
      numeroDocumento: sanearDocumento(cliente.numeroDocumento, cliente.tipoDocumento),
      telefono: soloDigitos(cliente.telefono),
    }
  })
  const [errores, setErrores] = useState({})

  const esEdicion = Boolean(cliente)

  const ciudades = useMemo(
    () => CIUDADES_POR_DEPARTAMENTO[datos.departamento] || [],
    [datos.departamento],
  )

  const limpiarError = useCallback((...campos) => {
    setErrores((prev) => {
      let changed = false
      const next = { ...prev }
      for (const c of campos) {
        if (next[c]) {
          delete next[c]
          changed = true
        }
      }
      return changed ? next : prev
    })
  }, [])

  const cambiar = useCallback(
    (e) => {
      const { name } = e.target
      let { value } = e.target

      if (name === 'correoElectronico') {
        value = value.toLowerCase()
      }

      setDatos((prev) => {
        if (name === 'tipoDocumento') {
          return {
            ...prev,
            tipoDocumento: value,
            numeroDocumento: sanearDocumento(prev.numeroDocumento, value),
          }
        }
        if (name === 'departamento') {
          const capitales = CIUDADES_POR_DEPARTAMENTO[value] || []
          return {
            ...prev,
            departamento: value,
            ciudad: capitales[0] || '',
          }
        }
        if (name === 'numeroDocumento') {
          return { ...prev, numeroDocumento: sanearDocumento(value, prev.tipoDocumento) }
        }
        if (name === 'telefono') {
          return { ...prev, telefono: soloDigitos(value) }
        }
        return { ...prev, [name]: value }
      })

      if (name === 'departamento') {
        limpiarError('departamento', 'ciudad')
      } else {
        limpiarError(name)
      }
    },
    [limpiarError],
  )

  const validar = useCallback(() => {
    const err = {}
    for (const campo of OBLIGATORIOS) {
      if (!datos[campo] || !String(datos[campo]).trim()) {
        err[campo] = 'Obligatorio'
      }
    }

    if (datos.numeroDocumento) {
      if (esPasaporte(datos.tipoDocumento)) {
        if (!PASAPORTE_RE.test(datos.numeroDocumento)) {
          err.numeroDocumento = 'Pasaporte: mínimo 9 caracteres (letras y números)'
        }
      } else if (!DOC_RE.test(datos.numeroDocumento)) {
        err.numeroDocumento = 'Debe tener entre 6 y 10 dígitos y comenzar entre 1 y 9'
      }
    }

    if (datos.telefono) {
      if (!TEL_RE.test(datos.telefono)) {
        err.telefono = 'Celular de 10 dígitos que empieza con 3'
      }
    }

    if (datos.correoElectronico) {
      if (!EMAIL_RE.test(datos.correoElectronico)) {
        err.correoElectronico = 'Formato: algo@dominio.com'
      }
    }

    if (datos.departamento && !DEPARTAMENTOS.includes(datos.departamento)) {
      err.departamento = 'Seleccione un departamento válido'
    }

    if (datos.ciudad) {
      const lista = CIUDADES_POR_DEPARTAMENTO[datos.departamento] || []
      if (!lista.includes(datos.ciudad)) {
        err.ciudad = 'Seleccione una ciudad del departamento'
      }
    }

    if (datos.estado !== 'Activo' && datos.estado !== 'Inactivo') {
      err.estado = 'Debe ser Activo o Inactivo'
    }

    setErrores(err)
    return Object.keys(err).length === 0
  }, [datos])

  const payload = useMemo(() => {
    const { id: _id, ...rest } = datos
    return rest
  }, [datos])

  const enviar = (e) => {
    e.preventDefault()
    if (!validar() || guardando) return
    onGuardar(payload)
  }

  return (
    <form className="form-shell" onSubmit={enviar} noValidate>
      <div className="form-header">
        <div>
          <h2>{esEdicion ? 'Editar cliente' : 'Nuevo cliente'}</h2>
          <p>
            {esEdicion
              ? 'Actualiza los datos del registro. Los campos se validan antes de guardar.'
              : 'Completa la ficha. Los datos se validan antes de enviarse al servidor.'}
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onCancelar} disabled={guardando}>
          Volver al listado
        </button>
      </div>

      <div className="form-sections">
        <section className="form-section">
          <header>
            <span className="step">01</span>
            <h3>Identidad</h3>
          </header>
          <div className="body">
            <Field nombre="tipoDocumento" etiqueta="Tipo de documento" error={errores.tipoDocumento}>
              <select
                id="tipoDocumento"
                name="tipoDocumento"
                value={datos.tipoDocumento}
                onChange={cambiar}
              >
                {['CC', 'TI', 'CE', 'PA', 'Otro'].map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              nombre="numeroDocumento"
              etiqueta="Número de documento"
              value={datos.numeroDocumento}
              error={errores.numeroDocumento}
              onChange={cambiar}
              hint={
                esPasaporte(datos.tipoDocumento)
                  ? 'Pasaporte: mínimo 9 caracteres, permite letras'
                  : 'Entre 6 y 10 dígitos, inicia entre 1 y 9'
              }
              inputProps={
                esPasaporte(datos.tipoDocumento)
                  ? { maxLength: 15, autoCapitalize: 'characters', spellCheck: false }
                  : { inputMode: 'numeric', maxLength: 10, pattern: '[0-9]*' }
              }
            />
            <Field nombre="estadoCivil" etiqueta="Estado civil" error={errores.estadoCivil}>
              <select
                id="estadoCivil"
                name="estadoCivil"
                value={datos.estadoCivil}
                onChange={cambiar}
              >
                {['Soltero', 'Casado', 'Union libre', 'Divorciado', 'Otro'].map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              nombre="nombres"
              etiqueta="Nombres"
              value={datos.nombres}
              error={errores.nombres}
              onChange={cambiar}
            />
            <Field
              nombre="apellidos"
              etiqueta="Apellidos"
              value={datos.apellidos}
              error={errores.apellidos}
              onChange={cambiar}
            />
            <Field
              nombre="fechaNacimiento"
              etiqueta="Fecha de nacimiento"
              tipo="date"
              value={datos.fechaNacimiento}
              error={errores.fechaNacimiento}
              onChange={cambiar}
            />
            <Field nombre="genero" etiqueta="Género" error={errores.genero}>
              <select id="genero" name="genero" value={datos.genero} onChange={cambiar}>
                {['Masculino', 'Femenino', 'Otro'].map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </Field>
            <Field nombre="estado" etiqueta="Estado" error={errores.estado}>
              <select id="estado" name="estado" value={datos.estado} onChange={cambiar}>
                {['Activo', 'Inactivo'].map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </section>

        <section className="form-section">
          <header>
            <span className="step">02</span>
            <h3>Contacto y ubicación</h3>
          </header>
          <div className="body">
            <Field
              nombre="telefono"
              etiqueta="Teléfono"
              value={datos.telefono}
              error={errores.telefono}
              onChange={cambiar}
              hint="Celular: 10 dígitos que empiezan con 3"
              inputProps={{ inputMode: 'numeric', maxLength: 10, pattern: '[0-9]*' }}
            />
            <Field
              nombre="correoElectronico"
              etiqueta="Correo electrónico"
              tipo="email"
              value={datos.correoElectronico}
              error={errores.correoElectronico}
              onChange={cambiar}
              span={2}
              hint="Se guarda en minúsculas · algo@dominio.com"
              inputProps={{ autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false }}
            />
            <Field
              nombre="direccion"
              etiqueta="Dirección"
              value={datos.direccion}
              error={errores.direccion}
              onChange={cambiar}
              span={3}
            />
            <Field nombre="departamento" etiqueta="Departamento" error={errores.departamento}>
              <select
                id="departamento"
                name="departamento"
                value={datos.departamento}
                onChange={cambiar}
              >
                <option value="">Seleccione…</option>
                {DEPARTAMENTOS.map((dep) => (
                  <option key={dep} value={dep}>
                    {dep}
                  </option>
                ))}
              </select>
            </Field>
            <Field nombre="ciudad" etiqueta="Ciudad" error={errores.ciudad}>
              <select
                id="ciudad"
                name="ciudad"
                value={datos.ciudad}
                onChange={cambiar}
                disabled={!datos.departamento}
              >
                <option value="">
                  {datos.departamento ? 'Seleccione…' : 'Primero elija departamento'}
                </option>
                {ciudades.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </section>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancelar} disabled={guardando}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando ? 'Guardando…' : esEdicion ? 'Guardar cambios' : 'Crear cliente'}
        </button>
      </div>
    </form>
  )
}
