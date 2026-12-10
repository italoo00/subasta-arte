import { useState } from 'react'
import ObraImagen from './ObraImagen'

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
          <h2>{inicial ? 'Editar pieza del catálogo' : 'Registrar nueva obra'}</h2>
          <p className="muted">
            La pieza quedará vinculada a un coleccionista ya registrado.
          </p>
        </div>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="titulo">Título de la obra</label>
          <input
            id="titulo"
            name="titulo"
            placeholder="Ej. Atardecer en Barranco"
            value={formulario.titulo}
            onChange={cambiar}
            maxLength={255}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="artista">Autor / Artista</label>
          <input
            id="artista"
            name="artista"
            placeholder="Ej. Fernando de Szyszlo"
            value={formulario.artista}
            onChange={cambiar}
            maxLength={255}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="precioBase">Precio de salida (S/)</label>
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
          <label htmlFor="propietarioId">Coleccionista / Propietario (ID)</label>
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
          <small className="muted">
            Debe coincidir con un usuario registrado en la casa de subastas.
          </small>
        </div>

        <div className="field full">
          <label htmlFor="imagenUrl">Imagen de la obra (URL)</label>
          <input
            id="imagenUrl"
            name="imagenUrl"
            type="url"
            placeholder="https://..."
            value={formulario.imagenUrl}
            onChange={cambiar}
          />
          {formulario.imagenUrl.trim() && (
            <div className="imagen-preview">
              <ObraImagen
                url={formulario.imagenUrl}
                titulo={formulario.titulo}
                variante="preview"
              />
              <span className="muted">Vista previa de la pieza</span>
            </div>
          )}
        </div>

        <div className="field full">
          <label htmlFor="descripcion">Reseña o técnica de la obra</label>
          <textarea
            id="descripcion"
            name="descripcion"
            rows="4"
            maxLength={1000}
            placeholder="Óleo sobre lienzo, 80x60 cm. Escena costumbrista con luz de atardecer..."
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
          {guardando ? 'Guardando…' : 'Guardar pieza'}
        </button>
      </div>
    </form>
  )
}
