import { memo, useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  agrupar,
  edadPromedio,
  rangosEtarios,
  topN,
} from '../data/agregaciones'

const COLOR_ESTADO = { Activo: '#86efac', Inactivo: '#cbd5e1' }
const COLORES_GENERO = { Masculino: '#93c5fd', Femenino: '#c4b5fd', Otro: '#e2e8f0' }
const COLORES_EDAD = [
  '#dbeafe',
  '#bfdbfe',
  '#93c5fd',
  '#a5b4fc',
  '#c4b5fd',
  '#ddd6fe',
]
const RAMP_CIUDADES = [
  '#93c5fd',
  '#a5b4fc',
  '#c4b5fd',
  '#f0abfc',
  '#f9a8d4',
  '#fdba74',
  '#86efac',
  '#5eead4',
  '#7dd3fc',
  '#bae6fd',
]
const CHART_GRID = '#e8eef7'
const CHART_TICK = '#94a3b8'
const CHART_CURSOR = '#f1f5f9'

function etiquetaColor(item) {
  if (item == null) return ''
  if (typeof item === 'string') return item
  return String(item.name ?? '')
}

function colorEstado(item) {
  return COLOR_ESTADO[etiquetaColor(item)] ?? COLOR_ESTADO.Inactivo
}

function colorGenero(item) {
  const normalizado = etiquetaColor(item).trim().toLowerCase()
  if (normalizado === 'femenino') return COLORES_GENERO.Femenino
  if (normalizado === 'masculino') return COLORES_GENERO.Masculino
  return COLORES_GENERO.Otro
}

function colorRampa(rampa, indice) {
  return rampa[indice % rampa.length]
}

function DashTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  const item = payload[0]
  return (
    <div className="dash-tooltip">
      <span className="dash-tooltip-name">{label ?? item.name}</span>
      <span className="dash-tooltip-value">{item.value}</span>
    </div>
  )
}

function LegendList({ data, colores, colorDe }) {
  if (data.length === 0) return null
  const asignar = colorDe || ((_, i) => colorRampa(colores, i))
  return (
    <ul className="dash-legend">
      {data.map((d, i) => (
        <li key={d.name}>
          <span className="dot" style={{ backgroundColor: asignar(d, i) }} />
          <span className="name">{d.name}</span>
          <span className="value">{d.value}</span>
        </li>
      ))}
    </ul>
  )
}

function ChartCard({ titulo, subtitulo, children, footer }) {
  return (
    <section className="dash-card">
      <header className="dash-card-head">
        <h3>{titulo}</h3>
        {subtitulo ? <p>{subtitulo}</p> : null}
      </header>
      <div className="dash-chart">{children}</div>
      {footer}
    </section>
  )
}

function DonutCard({ titulo, data, colores, subtitulo, colorDe }) {
  const total = data.reduce((a, d) => a + d.value, 0)
  const asignar = colorDe || ((_, i) => colorRampa(colores, i))
  return (
    <ChartCard
      titulo={titulo}
      subtitulo={subtitulo}
      footer={<LegendList data={data} colorDe={colorDe} colores={colores} />}
    >
      <div className="donut-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={78}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((d, i) => (
                <Cell key={d.name} fill={asignar(d, i)} />
              ))}
            </Pie>
            <Tooltip content={DashTooltip} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center" aria-hidden="true">
          <span className="total">{total}</span>
          <span className="label">clientes</span>
        </div>
      </div>
    </ChartCard>
  )
}

export default memo(function Dashboard({ clientes }) {
  const datos = useMemo(() => {
    if (clientes.length === 0) return null
    const porValor = (campo) =>
      agrupar(clientes, campo).sort(
        (a, b) => b.value - a.value || a.name.localeCompare(b.name),
      )
    const estado = agrupar(clientes, 'estado').sort((a, b) =>
      a.name.localeCompare(b.name),
    )
    const genero = porValor('genero')
    const rangos = rangosEtarios(clientes)
    const ciudades = topN(clientes, 'ciudad', 5)
    const promedio = edadPromedio(clientes)
    let activos = 0
    let inactivos = 0
    let hombres = 0
    let mujeres = 0
    for (const c of clientes) {
      if (c.estado === 'Activo') activos += 1
      else inactivos += 1
      const generoValor = c.genero || ''
      if (/masculino/i.test(generoValor)) hombres += 1
      else if (/femenino/i.test(generoValor)) mujeres += 1
    }
    return {
      estado,
      genero,
      rangos,
      ciudades,
      promedio,
      activos,
      inactivos,
      hombres,
      mujeres,
    }
  }, [clientes])

  if (!datos) {
    return (
      <div className="panel state-block">
        <h3>Sin datos para mostrar</h3>
        <p>Registra clientes para ver los indicadores del directorio.</p>
      </div>
    )
  }

  return (
    <section className="dashboard" aria-label="Panel de indicadores">
      <div className="dash-intro">
        <h2>Indicadores del directorio</h2>
        <p>Resumen operativo de los clientes registrados</p>
      </div>

      <div className="kpi-row" aria-label="Indicadores principales">
        <div className="stat-chip">
          <span className="label">Total</span>
          <span className="value">{clientes.length}</span>
        </div>
        <div className="stat-chip is-active">
          <span className="label">Activos</span>
          <span className="value">{datos.activos}</span>
        </div>
        <div className="stat-chip is-inactive">
          <span className="label">Inactivos</span>
          <span className="value">{datos.inactivos}</span>
        </div>
        <div className="stat-chip is-age">
          <span className="label">Edad promedio</span>
          <span className="value">
            {datos.promedio !== null ? datos.promedio.toFixed(1) : '—'}
            {datos.promedio !== null ? <span className="unit"> años</span> : null}
          </span>
        </div>
        <div className="stat-chip is-male">
          <span className="label">Hombres</span>
          <span className="value">{datos.hombres}</span>
        </div>
        <div className="stat-chip is-female">
          <span className="label">Mujeres</span>
          <span className="value">{datos.mujeres}</span>
        </div>
      </div>

      <div className="dash-grid-2">
        <DonutCard
          titulo="Estado de cuenta"
          subtitulo="Distribución activo / inactivo"
          data={datos.estado}
          colorDe={colorEstado}
        />
        <DonutCard
          titulo="Distribución por género"
          data={datos.genero}
          colorDe={colorGenero}
        />
      </div>

      <div className="dash-grid-2">
        <ChartCard titulo="Rangos etarios" subtitulo="Calculado desde la fecha de nacimiento">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datos.rangos} barCategoryGap="26%">
              <CartesianGrid vertical={false} stroke={CHART_GRID} />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                interval={0}
                tickMargin={8}
                tick={{ fontSize: 11.5, fill: CHART_TICK }}
              />
              <YAxis
                allowDecimals={false}
                width={30}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: CHART_TICK }}
              />
              <Tooltip content={DashTooltip} cursor={{ fill: CHART_CURSOR }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {datos.rangos.map((d, i) => (
                  <Cell key={d.name} fill={COLORES_EDAD[i % COLORES_EDAD.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard titulo="Top 5 ciudades" subtitulo="Mayor concentración de clientes">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={datos.ciudades}
              layout="vertical"
              margin={{ left: 0, right: 16 }}
            >
              <CartesianGrid horizontal={false} stroke={CHART_GRID} />
              <XAxis
                type="number"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: CHART_TICK }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: CHART_TICK }}
              />
              <Tooltip content={DashTooltip} cursor={{ fill: CHART_CURSOR }} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18}>
                {datos.ciudades.map((d, i) => (
                  <Cell key={d.name} fill={colorRampa(RAMP_CIUDADES, i)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  )
})
