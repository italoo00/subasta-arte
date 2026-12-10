import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { subastasApi } from '../api/subastas'
import EstadoBadge from '../components/EstadoBadge'
import FormularioPuja from '../components/FormularioPuja'
import HistorialPujas from '../components/HistorialPujas'
import ObraImagen from '../components/ObraImagen'
import { usePermisoUsuarioActivo } from '../hooks/usePermisoUsuarioActivo'
import { usePolling } from '../hooks/usePolling'

const formatoMoneda = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
})

const formatoFecha = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'long',
  timeStyle: 'short',
})

const etiquetasModalidad = {
  NORMAL: 'Subasta abierta',
  RESERVA: 'Con precio de reserva',
}

const notasEstado = {
  ACTIVA: 'Sesión en curso. La puja avanza según el esquema de incremento.',
  PROGRAMADA: 'El lote aún no abre. Revisa la fecha de apertura.',
  CERRADA: 'La sesión cerró; el lote espera adjudicación.',
  ADJUDICADA: 'Lote adjudicado al mejor postor.',
}

export default function SubastaDetallePage() {
  const { id } = useParams()
  const [subasta, setSubasta] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensajeEstado, setMensajeEstado] = useState('')
  const [errorEstado, setErrorEstado] = useState('')
  const [procesandoEstado, setProcesandoEstado] = useState(false)
  const [versionPujas, setVersionPujas] = useState(0)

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
      return 'Elige un usuario verificado en el menú superior para gestionar la subasta.'
    }
    if (!usuarioActivo) {
      return 'El usuario activo ya no está disponible. Elige otro en el menú superior.'
    }
    return `"${usuarioActivo.username}" no está verificado. Solo los usuarios verificados pueden gestionar el ciclo de vida de la subasta.`
  }

  useEffect(() => {
    let activo = true

    subastasApi
      .obtener(id)
      .then((datos) => {
        if (activo) {
          setSubasta(datos)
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
  }, [id])

  const recargarSubasta = useCallback(
    () => subastasApi.obtener(id).then(setSubasta).catch(() => {}),
    [id],
  )

  usePolling(recargarSubasta, 4000, false)

  async function alPujar() {
    await recargarSubasta()
    setVersionPujas((valor) => valor + 1)
  }

  async function cambiarEstado(accion, textoExito) {
    setErrorEstado('')
    setMensajeEstado('')

    if (!puedeGestionar) {
      setErrorEstado(motivoBloqueo())
      return
    }

    setProcesandoEstado(true)

    try {
      const actualizada = await accion(id, usuarioActivoId)
      setSubasta(actualizada)
      setMensajeEstado(textoExito)
    } catch (excepcion) {
      setErrorEstado(excepcion.message)
    } finally {
      setProcesandoEstado(false)
    }
  }

  if (cargando) {
    return <p className="loading">Abriendo la ficha del lote…</p>
  }

  if (error) {
    return (
      <section>
        <p className="message message-error">{error}</p>
        <Link to="/subastas" className="button button-secondary">
          Volver a la sala de subastas
        </Link>
      </section>
    )
  }

  if (!subasta) {
    return null
  }

  const modalidad =
    etiquetasModalidad[subasta.tipoSubasta] ?? subasta.tipoSubasta

  return (
    <section className="subasta-detalle">
      <div className="breadcrumb">
        <Link to="/subastas">Sala de Subastas</Link>
        <span>/</span>
        <span>Lote #{subasta.id}</span>
      </div>

      <header className="page-hero">
        <div className="page-hero-copy">
          <span className="page-hero-badge">
            Lote #{subasta.id} · {modalidad}
          </span>
          <h1 className="page-hero-title">{subasta.obra.titulo}</h1>
          <p className="page-hero-subtitle">{subasta.obra.artista}</p>
        </div>
        <EstadoBadge estado={subasta.estado} />
      </header>

      <article className="card ciclo-vida-card">
        <div className="ciclo-vida-cabecera">
          <div className="card-header">
            <h2>Control del ciclo de vida ({subasta.estado})</h2>
          </div>

          {puedeGestionar ? (
            <div className="ciclo-vida-acciones">
              {subasta.estado === 'PROGRAMADA' && (
                <button
                  type="button"
                  className="button button-primary"
                  disabled={procesandoEstado}
                  onClick={() =>
                    cambiarEstado(
                      subastasApi.activar,
                      'La subasta ahora está ACTIVA.',
                    )
                  }
                >
                  {procesandoEstado ? 'Procesando…' : 'Activar subasta'}
                </button>
              )}

              {subasta.estado === 'ACTIVA' && (
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={procesandoEstado}
                  onClick={() =>
                    cambiarEstado(
                      subastasApi.cerrar,
                      'La subasta ha sido CERRADA.',
                    )
                  }
                >
                  {procesandoEstado ? 'Procesando…' : 'Cerrar subasta'}
                </button>
              )}

              {subasta.estado === 'CERRADA' && (
                <button
                  type="button"
                  className="button button-primary"
                  disabled={procesandoEstado}
                  onClick={() =>
                    cambiarEstado(
                      subastasApi.adjudicar,
                      'La subasta ha sido ADJUDICADA al postor ganador.',
                    )
                  }
                >
                  {procesandoEstado ? 'Procesando…' : 'Adjudicar subasta'}
                </button>
              )}
            </div>
          ) : (
            subasta.estado !== 'ADJUDICADA' && (
              <p className="ciclo-vida-bloqueo muted">{motivoBloqueo()}</p>
            )
          )}
        </div>

        {errorEstado && <p className="message message-error">{errorEstado}</p>}
        {mensajeEstado && (
          <p className="message message-success">{mensajeEstado}</p>
        )}

        {subasta.estado === 'ADJUDICADA' && (
          <p className="ciclo-vida-resultado">
            Subasta finalizada y adjudicada al{' '}
            <strong>
              {subasta.ganadorUsername ??
                (subasta.ganadorId == null
                  ? 'postor ganador'
                  : `Usuario #${subasta.ganadorId}`)}
            </strong>{' '}
            por{' '}
            <strong>
              {formatoMoneda.format(subasta.montoFinal ?? subasta.precioActual)}
            </strong>
            .
          </p>
        )}
      </article>

      <div className="detail-grid detail-grid-galeria">
        <article className="card obra-destacada">
          <div className="obra-marco">
            <ObraImagen
              url={subasta.obra.imagenUrl}
              titulo={subasta.obra.titulo}
              variante="detail"
            />
          </div>
          <div className="obra-destacada-info">
            <span className="obra-kicker">Pieza del lote</span>
            <h2 className="obra-destacada-titulo">{subasta.obra.titulo}</h2>
            <p className="obra-destacada-artista">{subasta.obra.artista}</p>
            <p className="obra-destacada-descripcion">
              {subasta.obra.descripcion ||
                'La reseña de esta pieza aún no está disponible.'}
            </p>
            <dl className="detail-list detalle-tecnico">
              <div>
                <dt>Precio de salida</dt>
                <dd className="money">
                  {formatoMoneda.format(subasta.obra.precioBase)}
                </dd>
              </div>
              <div>
                <dt>Propietario</dt>
                <dd>
                  {subasta.obra.propietarioUsername ??
                    `Usuario #${subasta.obra.propietarioId}`}
                </dd>
              </div>
            </dl>
          </div>
        </article>

        <aside className="card puja-card">
          <div className="card-header">
            <h2>Ficha de puja</h2>
            <EstadoBadge estado={subasta.estado} />
          </div>

          <div className="puja-actual">
            <span className="puja-label">Puja actual</span>
            <strong className="puja-valor money">
              {formatoMoneda.format(subasta.precioActual)}
            </strong>
            <span className="puja-nota">
              {notasEstado[subasta.estado] ??
                'Consulta los datos del lote y su calendario.'}
            </span>
          </div>

          <dl className="detail-list">
            <div>
              <dt>Modalidad</dt>
              <dd>{modalidad}</dd>
            </div>
            <div>
              <dt>Precio de reserva</dt>
              <dd className="money">
                {subasta.precioReserva == null
                  ? 'No aplica'
                  : formatoMoneda.format(subasta.precioReserva)}
              </dd>
            </div>
            <div>
              <dt>Incremento por puja</dt>
              <dd>
                {subasta.tipoIncremento} · {subasta.valorIncremento}
                {subasta.tipoIncremento === 'PORCENTUAL' ? ' %' : ' S/'}
              </dd>
            </div>
            <div>
              <dt>Apertura</dt>
              <dd>{formatoFecha.format(new Date(subasta.fechaInicio))}</dd>
            </div>
            <div>
              <dt>Cierre</dt>
              <dd>{formatoFecha.format(new Date(subasta.fechaFin))}</dd>
            </div>
            <div>
              <dt>Mejor postor</dt>
              <dd>
                {subasta.postorActualUsername ??
                  (subasta.postorActualId == null
                    ? 'Aún sin pujas'
                    : `Usuario #${subasta.postorActualId}`)}
              </dd>
            </div>
            {subasta.estado === 'ADJUDICADA' && (
              <>
                <div>
                  <dt>Ganador</dt>
                  <dd>
                    {subasta.ganadorUsername ??
                      (subasta.ganadorId == null
                        ? 'Sin registrar'
                        : `Usuario #${subasta.ganadorId}`)}
                  </dd>
                </div>
                <div>
                  <dt>Monto final</dt>
                  <dd className="money">
                    {subasta.montoFinal == null
                      ? 'Sin registrar'
                      : formatoMoneda.format(subasta.montoFinal)}
                  </dd>
                </div>
              </>
            )}
          </dl>

          <FormularioPuja subasta={subasta} alPujar={alPujar} />
        </aside>
      </div>

      <HistorialPujas
        key={subasta.id}
        subastaId={subasta.id}
        version={versionPujas}
      />

      <p className="note">
        El precio y el historial se actualizan solos cada 4 segundos. La
        activación y el cierre también se sincronizan con las fechas del lote.
      </p>
    </section>
  )
}
