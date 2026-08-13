const RANGOS_ETARIOS = [
  { etiqueta: 'Menor de 18', min: 0, max: 17 },
  { etiqueta: '18 a 25', min: 18, max: 25 },
  { etiqueta: '26 a 35', min: 26, max: 35 },
  { etiqueta: '36 a 45', min: 36, max: 45 },
  { etiqueta: '46 a 60', min: 46, max: 60 },
  { etiqueta: 'Mayor de 60', min: 61, max: 130 },
]

export function agrupar(clientes, campo) {
  const mapa = new Map()
  for (const c of clientes) {
    const clave = c[campo] || 'Sin dato'
    mapa.set(clave, (mapa.get(clave) || 0) + 1)
  }
  return [...mapa.entries()].map(([name, value]) => ({ name, value }))
}

export function edad(fechaNacimiento) {
  if (!fechaNacimiento) return null
  const [anio, mes, dia] = String(fechaNacimiento)
    .split('T')[0]
    .split('-')
    .map(Number)
  if (!anio || !mes || !dia) return null
  const hoy = new Date()
  let anios = hoy.getFullYear() - anio
  const mesActual = hoy.getMonth() + 1
  const diaActual = hoy.getDate()
  if (mesActual < mes || (mesActual === mes && diaActual < dia)) anios -= 1
  return anios >= 0 ? anios : null
}

export function rangosEtarios(clientes) {
  return RANGOS_ETARIOS.map((r) => ({
    name: r.etiqueta,
    value: clientes.filter((c) => {
      const e = edad(c.fechaNacimiento)
      return e !== null && e >= r.min && e <= r.max
    }).length,
  }))
}

export function edadPromedio(clientes) {
  const edades = clientes
    .map((c) => edad(c.fechaNacimiento))
    .filter((e) => e !== null)
  if (edades.length === 0) return null
  return edades.reduce((a, b) => a + b, 0) / edades.length
}

export function topN(clientes, campo, n) {
  return agrupar(clientes, campo)
    .sort((a, b) => b.value - a.value)
    .slice(0, n)
}

export function ultimosN(clientes, n) {
  return [...clientes].slice(-n).reverse()
}
