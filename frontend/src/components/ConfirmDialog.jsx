import { useEffect, useRef } from 'react'

export default function ConfirmDialog({ abierto, titulo, mensaje, confirmarLabel, onConfirmar, onCancelar }) {
  const confirmarRef = useRef(null)

  useEffect(() => {
    if (!abierto) return undefined
    confirmarRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onCancelar()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [abierto, onCancelar])

  if (!abierto) return null

  return (
    <div className="dialog-backdrop" role="presentation" onClick={onCancelar}>
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-title">{titulo}</h3>
        <p id="confirm-desc">{mensaje}</p>
        <div className="dialog-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancelar}>
            Cancelar
          </button>
          <button
            ref={confirmarRef}
            type="button"
            className="btn btn-danger"
            onClick={onConfirmar}
          >
            {confirmarLabel || 'Eliminar'}
          </button>
        </div>
      </div>
    </div>
  )
}
