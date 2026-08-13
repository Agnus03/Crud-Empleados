import { memo, useCallback, useMemo, useState } from 'react'

function iniciales(nombres = '', apellidos = '') {
  const a = nombres.trim().charAt(0)
  const b = apellidos.trim().charAt(0)
  return `${a}${b}`.toUpperCase() || '?'
}

function formatearFecha(iso) {
  if (!iso) return '—'
  const [anio, mes, dia] = String(iso).split('T')[0].split('-')
  if (!anio || !mes || !dia) return '—'
  return `${dia}/${mes}/${anio}`
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

function ChevronIcon({ abierto }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={abierto ? 'chevron is-open' : 'chevron'}
    >
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DetalleCampos({ cliente }) {
  return (
    <div className="client-detail-grid">
      <div>
        <span className="k">Fecha de nacimiento</span>
        <span>{formatearFecha(cliente.fechaNacimiento)}</span>
      </div>
      <div>
        <span className="k">Estado civil</span>
        <span>{cliente.estadoCivil || '—'}</span>
      </div>
      <div>
        <span className="k">Ciudad</span>
        <span>{cliente.ciudad || '—'}</span>
      </div>
      <div>
        <span className="k">Dirección</span>
        <span>{cliente.direccion || '—'}</span>
      </div>
    </div>
  )
}

function ClienteRow({ cliente, expandido, onToggle, onEditar, onEliminar }) {
  const panelId = `detalle-${cliente.id}`
  return (
    <>
      <tr className={expandido ? 'is-expanded' : undefined}>
        <td>
          <div className="person-cell">
            <div className="avatar" aria-hidden="true">
              {iniciales(cliente.nombres, cliente.apellidos)}
            </div>
            <div className="person-meta">
              <div className="name">
                {cliente.nombres} {cliente.apellidos}
              </div>
              <div className="sub">
                {cliente.ciudad}
                {cliente.departamento ? ` · ${cliente.departamento}` : ''}
              </div>
            </div>
          </div>
        </td>
        <td>
          <div className="doc-id">
            {cliente.tipoDocumento} {cliente.numeroDocumento}
          </div>
        </td>
        <td>
          <div className="contact-stack">
            <span>{cliente.telefono}</span>
            <span className="muted">{cliente.correoElectronico}</span>
          </div>
        </td>
        <td>{cliente.genero}</td>
        <td>
          <span
            className={`badge ${cliente.estado === 'Activo' ? 'badge-activo' : 'badge-inactivo'}`}
          >
            {cliente.estado}
          </span>
        </td>
        <td>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              aria-expanded={expandido}
              aria-controls={panelId}
              onClick={() => onToggle(cliente.id)}
            >
              <ChevronIcon abierto={expandido} />
              {expandido ? 'Ver menos' : 'Ver más'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEditar(cliente)}>
              Editar
            </button>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => onEliminar(cliente)}
            >
              Eliminar
            </button>
          </div>
        </td>
      </tr>
      {expandido ? (
        <tr className="detail-row">
          <td colSpan={6}>
            <div id={panelId} className="client-detail-panel" role="region" aria-label="Detalle del cliente">
              <DetalleCampos cliente={cliente} />
            </div>
          </td>
        </tr>
      ) : null}
    </>
  )
}

const ClienteRowMemo = memo(ClienteRow)

function ClienteCard({ cliente, expandido, onToggle, onEditar, onEliminar }) {
  const panelId = `detalle-m-${cliente.id}`
  return (
    <article className={`client-card${expandido ? ' is-expanded' : ''}`}>
      <div className="client-card-top">
        <div className="person-cell">
          <div className="avatar" aria-hidden="true">
            {iniciales(cliente.nombres, cliente.apellidos)}
          </div>
          <div className="person-meta">
            <div className="name">
              {cliente.nombres} {cliente.apellidos}
            </div>
            <div className="sub">
              {cliente.tipoDocumento} {cliente.numeroDocumento}
            </div>
          </div>
        </div>
        <span
          className={`badge ${cliente.estado === 'Activo' ? 'badge-activo' : 'badge-inactivo'}`}
        >
          {cliente.estado}
        </span>
      </div>
      <div className="client-card-grid">
        <div>
          <span className="k">Teléfono</span>
          {cliente.telefono}
        </div>
        <div>
          <span className="k">Ciudad</span>
          {cliente.ciudad}
        </div>
        <div>
          <span className="k">Correo</span>
          {cliente.correoElectronico}
        </div>
        <div>
          <span className="k">Género</span>
          {cliente.genero}
        </div>
      </div>
      {expandido ? (
        <div id={panelId} className="client-detail-panel" role="region" aria-label="Detalle del cliente">
          <DetalleCampos cliente={cliente} />
        </div>
      ) : null}
      <div className="client-card-actions">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          aria-expanded={expandido}
          aria-controls={panelId}
          onClick={() => onToggle(cliente.id)}
        >
          <ChevronIcon abierto={expandido} />
          {expandido ? 'Ver menos' : 'Ver más'}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEditar(cliente)}>
          Editar
        </button>
        <button
          type="button"
          className="btn btn-danger-outline btn-sm"
          onClick={() => onEliminar(cliente)}
        >
          Eliminar
        </button>
      </div>
    </article>
  )
}

const ClienteCardMemo = memo(ClienteCard)

function ClienteList({
  clientes,
  cargando,
  busqueda,
  filtroEstado,
  onBusqueda,
  onFiltroEstado,
  onNuevo,
  onEditar,
  onEliminar,
}) {
  const [expandidos, setExpandidos] = useState(() => new Set())

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return clientes.filter((c) => {
      if (filtroEstado !== 'Todos' && c.estado !== filtroEstado) return false
      if (!q) return true
      return String(c.numeroDocumento || '').toLowerCase().includes(q)
    })
  }, [clientes, busqueda, filtroEstado])

  const onToggle = useCallback((id) => {
    setExpandidos((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  return (
    <section className="panel" aria-label="Listado de clientes">
      <div className="panel-toolbar">
        <div className="toolbar-left">
          <div className="search-field">
            <span className="icon">
              <SearchIcon />
            </span>
            <input
              type="search"
              value={busqueda}
              onChange={(e) => onBusqueda(e.target.value)}
              placeholder="Buscar por número de documento…"
              aria-label="Buscar clientes"
            />
          </div>
          <div className="filter-pills" role="group" aria-label="Filtrar por estado">
            {['Todos', 'Activo', 'Inactivo'].map((op) => (
              <button
                key={op}
                type="button"
                aria-pressed={filtroEstado === op}
                onClick={() => onFiltroEstado(op)}
              >
                {op}
              </button>
            ))}
          </div>
          <span className="result-meta">
            {cargando ? 'Cargando…' : `${filtrados.length} de ${clientes.length}`}
          </span>
        </div>
        <button type="button" className="btn btn-primary" onClick={onNuevo}>
          <PlusIcon />
          Nuevo cliente
        </button>
      </div>

      {cargando ? (
        <div className="skeleton-rows" aria-busy="true" aria-label="Cargando clientes">
          <div className="skeleton-row" />
          <div className="skeleton-row" />
          <div className="skeleton-row" />
          <div className="skeleton-row" />
        </div>
      ) : filtrados.length === 0 ? (
        <div className="state-block">
          <h3>{clientes.length === 0 ? 'Aún no hay clientes' : 'Sin coincidencias'}</h3>
          <p>
            {clientes.length === 0
              ? 'Registra el primer cliente para empezar a construir el directorio.'
              : 'Verifica el número de documento o cambia el filtro de estado.'}
          </p>
          {clientes.length === 0 ? (
            <button type="button" className="btn btn-primary" onClick={onNuevo}>
              <PlusIcon />
              Nuevo cliente
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="registry-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Documento</th>
                  <th>Contacto</th>
                  <th>Género</th>
                  <th>Estado</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((cliente) => (
                  <ClienteRowMemo
                    key={cliente.id}
                    cliente={cliente}
                    expandido={expandidos.has(cliente.id)}
                    onToggle={onToggle}
                    onEditar={onEditar}
                    onEliminar={onEliminar}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <div className="mobile-list">
            {filtrados.map((cliente) => (
              <ClienteCardMemo
                key={cliente.id}
                cliente={cliente}
                expandido={expandidos.has(cliente.id)}
                onToggle={onToggle}
                onEditar={onEditar}
                onEliminar={onEliminar}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default memo(ClienteList)
