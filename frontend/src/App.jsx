import { lazy, Suspense, useCallback, useEffect, useMemo, useState, useTransition } from 'react'
import Alerta from './components/Alerta'
import ClienteForm from './components/ClienteForm'
import ClienteList from './components/ClienteList'
import ConfirmDialog from './components/ConfirmDialog'
import {
  actualizarCliente,
  crearCliente,
  eliminarCliente,
  listarClientes,
} from './services/clienteApi'

const Dashboard = lazy(() => import('./components/Dashboard'))

let dashboardPrefetched = false
function prefetchDashboard() {
  if (dashboardPrefetched) return
  dashboardPrefetched = true
  import('./components/Dashboard')
}

function DashboardSkeleton() {
  return (
    <div className="panel" aria-busy="true" aria-label="Cargando panel de indicadores">
      <div className="skeleton-rows">
        <div className="skeleton-row" />
        <div className="skeleton-row" />
        <div className="skeleton-row" />
        <div className="skeleton-row" />
      </div>
    </div>
  )
}

export default function App() {
  const [clientes, setClientes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [vista, setVista] = useState('lista')
  const [clienteEdicion, setClienteEdicion] = useState(null)
  const [mensaje, setMensaje] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [guardando, setGuardando] = useState(false)
  const [pendienteEliminar, setPendienteEliminar] = useState(null)
  const [, startTransition] = useTransition()

  const cargar = useCallback(async () => {
    setCargando(true)
    try {
      const data = await listarClientes()
      startTransition(() => {
        setClientes(data)
      })
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message })
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const stats = useMemo(() => {
    let activos = 0
    let inactivos = 0
    for (const c of clientes) {
      if (c.estado === 'Activo') activos += 1
      else inactivos += 1
    }
    return { total: clientes.length, activos, inactivos }
  }, [clientes])

  const cerrarMensaje = useCallback(() => setMensaje(null), [])

  const abrirNuevo = useCallback(() => {
    setClienteEdicion(null)
    setVista('formulario')
  }, [])

  const abrirEditar = useCallback((cliente) => {
    setClienteEdicion(cliente)
    setVista('formulario')
  }, [])

  const cancelar = useCallback(() => {
    setVista('lista')
    setClienteEdicion(null)
  }, [])

  const guardar = useCallback(
    async (datos) => {
      setGuardando(true)
      try {
        if (clienteEdicion) {
          await actualizarCliente(clienteEdicion.id, datos)
          setMensaje({ tipo: 'success', texto: 'Cliente actualizado' })
        } else {
          await crearCliente(datos)
          setMensaje({ tipo: 'success', texto: 'Cliente creado' })
        }
        setVista('lista')
        setClienteEdicion(null)
        await cargar()
      } catch (err) {
        setMensaje({ tipo: 'danger', texto: err.message })
      } finally {
        setGuardando(false)
      }
    },
    [clienteEdicion, cargar],
  )

  const pedirEliminar = useCallback((cliente) => {
    setPendienteEliminar(cliente)
  }, [])

  const confirmarEliminar = useCallback(async () => {
    if (!pendienteEliminar) return
    const cliente = pendienteEliminar
    setPendienteEliminar(null)
    try {
      await eliminarCliente(cliente.id)
      setMensaje({ tipo: 'success', texto: 'Cliente eliminado' })
      await cargar()
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message })
    }
  }, [pendienteEliminar, cargar])

  const cancelarEliminar = useCallback(() => setPendienteEliminar(null), [])

  const onBusqueda = useCallback((valor) => {
    startTransition(() => setBusqueda(valor))
  }, [])

  const onFiltroEstado = useCallback((valor) => {
    startTransition(() => setFiltroEstado(valor))
  }, [])

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-row">
          <div className="brand-mark">
            <div className="brand-seal" aria-hidden="true">
              RC
            </div>
            <div className="brand-copy">
              <h1>Registro de clientes</h1>
              <p>Directorio operativo · alta, consulta y mantenimiento</p>
            </div>
          </div>
        </div>
        {vista === 'lista' || vista === 'dashboard' ? (
          <nav className="app-nav" aria-label="Secciones de la aplicación">
            <button
              type="button"
              className={vista === 'lista' ? 'active' : ''}
              aria-pressed={vista === 'lista'}
              onClick={() => setVista('lista')}
            >
              Directorio
            </button>
            <button
              type="button"
              className={vista === 'dashboard' ? 'active' : ''}
              aria-pressed={vista === 'dashboard'}
              onClick={() => setVista('dashboard')}
              onPointerEnter={prefetchDashboard}
              onFocus={prefetchDashboard}
            >
              Dashboard
            </button>
          </nav>
        ) : null}
        {vista === 'lista' ? (
          <div className="stats-row" aria-label="Resumen del directorio">
            <div className="stat-chip">
              <span className="label">Total</span>
              <span className="value">{stats.total}</span>
            </div>
            <div className="stat-chip is-active">
              <span className="label">Activos</span>
              <span className="value">{stats.activos}</span>
            </div>
            <div className="stat-chip is-inactive">
              <span className="label">Inactivos</span>
              <span className="value">{stats.inactivos}</span>
            </div>
          </div>
        ) : null}
      </header>

      {mensaje ? (
        <Alerta tipo={mensaje.tipo} mensaje={mensaje.texto} onClose={cerrarMensaje} />
      ) : null}

      {vista === 'formulario' ? (
        <ClienteForm
          cliente={clienteEdicion}
          guardando={guardando}
          onGuardar={guardar}
          onCancelar={cancelar}
        />
      ) : vista === 'dashboard' ? (
        <Suspense fallback={<DashboardSkeleton />}>
          <Dashboard clientes={clientes} />
        </Suspense>
      ) : (
        <ClienteList
          clientes={clientes}
          cargando={cargando}
          busqueda={busqueda}
          filtroEstado={filtroEstado}
          onBusqueda={onBusqueda}
          onFiltroEstado={onFiltroEstado}
          onNuevo={abrirNuevo}
          onEditar={abrirEditar}
          onEliminar={pedirEliminar}
        />
      )}

      <ConfirmDialog
        abierto={Boolean(pendienteEliminar)}
        titulo="Eliminar cliente"
        mensaje={
          pendienteEliminar
            ? `Se eliminará a ${pendienteEliminar.nombres} ${pendienteEliminar.apellidos}. Esta acción no se puede deshacer.`
            : ''
        }
        confirmarLabel="Eliminar"
        onConfirmar={confirmarEliminar}
        onCancelar={cancelarEliminar}
      />
    </div>
  )
}
