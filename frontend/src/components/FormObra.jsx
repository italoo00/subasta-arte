import { useState } from 'react'

const formularioVacio = {
  titulo: '',
  artista: '',
  descripcion: '',
  imagenUrl: '',
  precioBase: '',
  propietarioId: '',
}

function valoresIniciales(inicial) {
  if (!inicial) {
    return { ...formularioVacio }
  }

  return {
    titulo: inicial.titulo ?? '',
    artista: inicial.artista ?? '',
    descripcion: inicial.descripcion ?? '',
    imagenUrl: inicial.imagenUrl ?? '',
    precioBase: String(inicial.precioBase ?? ''),
    propietarioId: String(inicial.propietarioId ?? ''),
  }
}

export default function FormObra({
  inicial,
  onGuardar,
  onCancelar,
  guardando,
}) {
  const [formulario, setFormulario] = useState(() => valoresIniciales(inicial))

  function cambiar(evento) {
    const { name, value } = evento.target
    setFormulario((anterior) => ({ ...anterior, [name]: value }))
  }

  function enviar(evento) {
    evento.preventDefault()
    onGuardar({
      ...formulario,
      precioBase: Number(formulario.precioBase),
      propietarioId: Number(formulario.propietarioId),
    })
  }

  return (
    <form className="card form-card" onSubmit={enviar}>
      <div className="card-header">
        <div>
          <h2>{inicial ? 'Editar obra' : 'Nueva obra'}</h2>
          <p className="muted">
            El propietario debe ser un usuario ya registrado en el sistema.
          </p>
        </div>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="titulo">Título</label>
          <input
            id="titulo"
            name="titulo"
            value={formulario.titulo}
            onChange={cambiar}
            maxLength={255}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="artista">Artista</label>
          <input
            id="artista"
            name="artista"
            value={formulario.artista}
            onChange={cambiar}
            maxLength={255}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="precioBase">Precio base (S/)</label>
          <input
            id="precioBase"
            name="precioBase"
            type="number"
            min="0.01"
            step="0.01"
            value={formulario.precioBase}
            onChange={cambiar}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="propietarioId">ID del propietario</label>
          <input
            id="propietarioId"
            name="propietarioId"
            type="number"
            min="1"
            step="1"
            value={formulario.propietarioId}
            onChange={cambiar}
            required
          />
        </div>

        <div className="field full">
          <label htmlFor="imagenUrl">URL de la imagen</label>
          <input
            id="imagenUrl"
            name="imagenUrl"
            type="url"
            placeholder="https://..."
            value={formulario.imagenUrl}
            onChange={cambiar}
          />
        </div>

        <div className="field full">
          <label htmlFor="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            name="descripcion"
            rows="4"
            maxLength={1000}
            value={formulario.descripcion}
            onChange={cambiar}
          />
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
        <button type="submit" className="button button-primary" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar obra'}
        </button>
      </div>
    </form>
  )
}
