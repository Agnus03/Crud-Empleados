import { useEffect } from 'react'

export default function Alerta({ tipo, mensaje, onClose }) {
  useEffect(() => {
    if (!mensaje) return undefined
    const id = window.setTimeout(onClose, 4200)
    return () => window.clearTimeout(id)
  }, [mensaje, onClose])

  if (!mensaje) return null

  const clase = tipo === 'success' ? 'toast-success' : 'toast-danger'

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      <div className={`toast ${clase}`}>
        <div className="toast-body">{mensaje}</div>
        <button type="button" className="toast-close" aria-label="Cerrar" onClick={onClose}>
          ×
        </button>
      </div>
    </div>
  )
}
