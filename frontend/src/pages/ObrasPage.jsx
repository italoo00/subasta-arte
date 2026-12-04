import { useCallback, useEffect, useState } from 'react'
import { obrasApi } from '../api/obras'
import FormObra from '../components/FormObra'

const formatoMoneda = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
})

export default function ObrasPage() {
  const [obras, setObras] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [obraEditando, setObraEditando] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setObras(await obrasApi.listar())
    } catch (excepcion) {
      setError(excepcion.message)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    let activo = true

    obrasApi
      .listar()
      .then((datos) => {
        if (activo) {
          setObras(datos)
        }
      })
      .catch((excepcion) => {
        if (activo) {
          setError(excepcion.message)
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false)
        }
      })

    return () => {
      activo = false
    }
  }, [])

  function abrirNueva() {
    setObraEditando(null)
    setMostrarFormulario(true)
    setError('')
    setMensaje('')
  }

  function abrirEdicion(obra) {
    setObraEditando(obra)
    setMostrarFormulario(true)
    setError('')
    setMensaje('')
  }

  function cancelarFormulario() {
    setMostrarFormulario(false)
    setObraEditando(null)
  }

  async function guardar(datos) {
    const esEdicion = Boolean(obraEditando)
    setGuardando(true)
    setError('')
    setMensaje('')

    try {
      if (esEdicion) {
        await obrasApi.actualizar(obraEditando.id, datos)
      } else {
        await obrasApi.crear(datos)
      }

      setMostrarFormulario(false)
      setObraEditando(null)
      setMensaje(esEdicion ? 'Obra actualizada correctamente.' : 'Obra creada correctamente.')
      await cargar()
    } catch (excepcion) {
      setError(excepcion.message)
    } finally {
      setGuardando(false)
    }
  }

  async function eliminar(obra) {
    const confirmado = window.confirm(
      `¿Eliminar la obra "${obra.titulo}"? Esta acción no se puede deshacer.`,
    )
    if (!confirmado) {
      return
    }

    setError('')
    setMensaje('')
    try {
      await obrasApi.eliminar(obra.id)
      setMensaje('Obra eliminada correctamente.')
      await cargar()
    } catch (excepcion) {
      setError(excepcion.message)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Obras</h1>
          <p className="page-subtitle">
            Registra y administra las obras que se publicarán en subasta.
          </p>
        </div>
        <button type="button" className="button button-primary" onClick={abrirNueva}>
          Nueva obra
        </button>
      </div>

      {error && <p className="message message-error">{error}</p>}
      {mensaje && <p className="message message-success">{mensaje}</p>}

      {mostrarFormulario && (
        <FormObra
          key={obraEditando?.id ?? 'nueva-obra'}
          inicial={obraEditando}
          onGuardar={guardar}
          onCancelar={cancelarFormulario}
          guardando={guardando}
        />
      )}

      <div className="card">
        {cargando ? (
          <p className="loading">Cargando obras…</p>
        ) : obras.length === 0 ? (
          <div className="empty-state">
            <strong>No hay obras registradas.</strong>
            <span>Usa el botón “Nueva obra” para crear la primera.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Artista</th>
                  <th>Precio base</th>
                  <th>Propietario</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {obras.map((obra) => (
                  <tr key={obra.id}>
                    <td className="muted">#{obra.id}</td>
                    <td>
                      <strong>{obra.titulo}</strong>
                      {obra.descripcion && (
                        <div className="table-detail">{obra.descripcion}</div>
                      )}
                    </td>
                    <td>{obra.artista}</td>
                    <td className="money">{formatoMoneda.format(obra.precioBase)}</td>
                    <td className="muted">Usuario #{obra.propietarioId}</td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="button button-small button-secondary"
                          onClick={() => abrirEdicion(obra)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="button button-small button-danger"
                          onClick={() => eliminar(obra)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
