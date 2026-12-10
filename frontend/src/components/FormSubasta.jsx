import { useState } from 'react'

function aInputFecha(fecha) {
  const desplazamiento = fecha.getTimezoneOffset()
  const local = new Date(fecha.getTime() - desplazamiento * 60000)
  return local.toISOString().slice(0, 16)
}

function valoresIniciales(obras) {
  const ahora = new Date()
  const manana = new Date(ahora.getTime() + 24 * 60 * 60 * 1000)

  return {
    obraId: obras.length > 0 ? String(obras[0].id) : '',
    fechaInicio: aInputFecha(ahora),
    fechaFin: aInputFecha(manana),
    tipoSubasta: 'NORMAL',
    precioReserva: '',
    tipoIncremento: 'FIJO',
    valorIncremento: '1.00',
  }
}

export default function FormSubasta({
  obras,
  onGuardar,
  onCancelar,
  guardando,
}) {
  const [formulario, setFormulario] = useState(() => valoresIniciales(obras))
  const sinObras = obras.length === 0
  const obraSeleccionada =
    formulario.obraId || (obras.length > 0 ? String(obras[0].id) : '')

  function cambiar(evento) {
    const { name, value } = evento.target
    setFormulario((anterior) => ({ ...anterior, [name]: value }))
  }

  function enviar(evento) {
    evento.preventDefault()
    onGuardar({
      obraId: Number(obraSeleccionada),
      fechaInicio: formulario.fechaInicio,
      fechaFin: formulario.fechaFin,
      tipoSubasta: formulario.tipoSubasta,
      precioReserva:
        formulario.tipoSubasta === 'RESERVA'
          ? Number(formulario.precioReserva)
          : null,
      tipoIncremento: formulario.tipoIncremento,
      valorIncremento: Number(formulario.valorIncremento),
    })
  }

  return (
    <form className="card form-card" onSubmit={enviar}>
      <div className="card-header">
        <div>
          <h2>Abrir nueva subasta</h2>
          <p className="muted">
            El lote ingresará a la sala en estado PROGRAMADA. La apertura, el
            cierre y la adjudicación se gestionan desde el ciclo de vida.
          </p>
        </div>
      </div>

      {sinObras && (
        <p className="message message-error">
          Primero incorpora al menos una pieza al catálogo para abrir una
          subasta.
        </p>
      )}

      <div className="form-grid">
        <div className="field full">
          <label htmlFor="obraId">Pieza del lote</label>
          <select
            id="obraId"
            name="obraId"
            value={obraSeleccionada}
            onChange={cambiar}
            required
            disabled={sinObras}
          >
            {sinObras && <option value="">Sin piezas disponibles</option>}
            {obras.map((obra) => (
              <option key={obra.id} value={obra.id}>
                Pieza #{obra.id} · {obra.titulo} — {obra.artista}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="fechaInicio">Apertura de la sesión</label>
          <input
            id="fechaInicio"
            name="fechaInicio"
            type="datetime-local"
            value={formulario.fechaInicio}
            onChange={cambiar}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="fechaFin">Cierre de la sesión</label>
          <input
            id="fechaFin"
            name="fechaFin"
            type="datetime-local"
            value={formulario.fechaFin}
            onChange={cambiar}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="tipoSubasta">Modalidad de subasta</label>
          <select
            id="tipoSubasta"
            name="tipoSubasta"
            value={formulario.tipoSubasta}
            onChange={cambiar}
          >
            <option value="NORMAL">Subasta abierta</option>
            <option value="RESERVA">Con precio de reserva</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="precioReserva">Precio de reserva (S/)</label>
          <input
            id="precioReserva"
            name="precioReserva"
            type="number"
            min="0"
            step="0.01"
            value={formulario.precioReserva}
            onChange={cambiar}
            required={formulario.tipoSubasta === 'RESERVA'}
            disabled={formulario.tipoSubasta !== 'RESERVA'}
            placeholder={
              formulario.tipoSubasta === 'RESERVA' ? 'Obligatorio' : 'No aplica'
            }
          />
        </div>

        <div className="field">
          <label htmlFor="tipoIncremento">Esquema de incremento</label>
          <select
            id="tipoIncremento"
            name="tipoIncremento"
            value={formulario.tipoIncremento}
            onChange={cambiar}
          >
            <option value="FIJO">Fijo (monto en soles)</option>
            <option value="PORCENTUAL">Porcentual (%)</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="valorIncremento">Incremento por puja</label>
          <input
            id="valorIncremento"
            name="valorIncremento"
            type="number"
            min="0.01"
            step="0.01"
            value={formulario.valorIncremento}
            onChange={cambiar}
            required
          />
          <small className="muted">
            Si es porcentual, usa 10 para representar 10 %.
          </small>
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="button button-secondary"
          onClick={onCancelar}
          disabled={guardando}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="button button-primary"
          disabled={guardando || sinObras}
        >
          {guardando ? 'Abriendo…' : 'Programar subasta'}
        </button>
      </div>
    </form>
  )
}
