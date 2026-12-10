import { useCallback, useEffect, useState } from 'react'
import { obrasApi } from '../api/obras'
import FormObra from '../components/FormObra'
import ObraImagen from '../components/ObraImagen'
import { usePermisoUsuarioActivo } from '../hooks/usePermisoUsuarioActivo'

const formatoMoneda = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
})

function aNumero(valor) {
  const numero = Number(valor)
  return Number.isFinite(numero) ? numero : 0
}

export default function ObrasPage() {
  const [obras, setObras] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [obraEditando, setObraEditando] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const {
    usuarioActivoId,
    usuarioActivo,
    cargando: cargandoPermiso,
    puedeGestionar,
  } = usePermisoUsuarioActivo()

  function motivoBloqueo() {
    if (cargandoPermiso) {
      return 'Verificando los permisos de tu cuenta…'
    }
    if (!usuarioActivoId) {
      return 'Elige un usuario en el menú superior para registrar obras.'
    }
    if (!usuarioActivo) {
      return 'El usuario activo ya no está disponible. Elige otro en el menú superior.'
    }
    return `"${usuarioActivo.username}" no está verificado. Solo los usuarios verificados pueden registrar nuevas obras.`
  }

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
    setMensaje('')
    if (!puedeGestionar) {
      setError(motivoBloqueo())
      return
    }
    setObraEditando(null)
    setMostrarFormulario(true)
    setError('')
  }

  function abrirEdicion(obra) {
    setMensaje('')
    if (!puedeGestionar) {
      setError(motivoBloqueo())
      return
    }
    setObraEditando(obra)
    setMostrarFormulario(true)
    setError('')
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
        await obrasApi.actualizar(obraEditando.id, datos, usuarioActivoId)
      } else {
        await obrasApi.crear(datos, usuarioActivoId)
      }

      setMostrarFormulario(false)
      setObraEditando(null)
      setMensaje(
        esEdicion
          ? 'Pieza actualizada en el catálogo.'
          : 'Pieza incorporada al catálogo.',
      )
      await cargar()
    } catch (excepcion) {
      setError(excepcion.message)
    } finally {
      setGuardando(false)
    }
  }

  async function eliminar(obra) {
    setError('')
    setMensaje('')
    if (!puedeGestionar) {
      setError(motivoBloqueo())
      return
    }

    const confirmado = window.confirm(
      `¿Retirar la pieza "${obra.titulo}" del catálogo? Esta acción no se puede deshacer.`,
    )
    if (!confirmado) {
      return
    }

    try {
      await obrasApi.eliminar(obra.id, usuarioActivoId)
      setMensaje('La pieza se retiró del catálogo.')
      await cargar()
    } catch (excepcion) {
      setError(excepcion.message)
    }
  }

  const totalObras = obras.length
  const valorBaseAcumulado = obras.reduce(
    (total, obra) => total + aNumero(obra.precioBase),
    0,
  )
  const mayorPrecioBase = obras.reduce(
    (maximo, obra) => Math.max(maximo, aNumero(obra.precioBase)),
    0,
  )
  return (
    <section>
      <header className="page-hero">
        <div className="page-hero-copy">
          <span className="page-hero-badge">Colección de la casa</span>
          <h1 className="page-hero-title">Catálogo de Obras</h1>
          <p className="page-hero-subtitle">
            Piezas de la colección disponibles para subasta.
          </p>
        </div>
        <button
          type="button"
          className="button button-primary page-hero-action"
          onClick={abrirNueva}
        >
          <span className="button-icon" aria-hidden="true">
            +
          </span>
          Registrar nueva obra
        </button>
      </header>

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

      <div className="metricas-grid">
        <article className="metrica-card">
          <span className="metrica-label">Piezas en catálogo</span>
          <strong className="metrica-valor">{totalObras}</strong>
        </article>
        <article className="metrica-card">
          <span className="metrica-label">Valor de salida acumulado</span>
          <strong className="metrica-valor money">
            {formatoMoneda.format(valorBaseAcumulado)}
          </strong>
        </article>
        <article className="metrica-card metrica-card-destacada">
          <span className="metrica-label">Pieza de mayor valor</span>
          <strong className="metrica-valor money">
            {formatoMoneda.format(mayorPrecioBase)}
          </strong>
        </article>
      </div>

      <div className="card">
        {cargando ? (
          <p className="loading">Cargando el catálogo…</p>
        ) : obras.length === 0 ? (
          <div className="empty-state">
            <strong>Aún no hay obras en el catálogo.</strong>
            <span>
              Registra la primera pieza con el botón «Registrar nueva obra».
            </span>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>N.º</th>
                  <th>Pieza</th>
                  <th>Autor / Artista</th>
                  <th>Precio de salida</th>
                  <th>Propietario</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {obras.map((obra) => (
                  <tr key={obra.id}>
                    <td className="muted lote-id">Pieza #{obra.id}</td>
                    <td>
                      <div className="obra-cell">
                        <ObraImagen
                          url={obra.imagenUrl}
                          titulo={obra.titulo}
                          variante="thumb"
                        />
                        <div className="obra-cell-texto">
                          <strong>{obra.titulo}</strong>
                          {obra.descripcion && (
                            <div className="table-detail">{obra.descripcion}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{obra.artista}</td>
                    <td className="money">{formatoMoneda.format(obra.precioBase)}</td>
                    <td className="muted">
                      {obra.propietarioUsername ??
                        `Usuario #${obra.propietarioId}`}
                    </td>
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
                          Retirar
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
