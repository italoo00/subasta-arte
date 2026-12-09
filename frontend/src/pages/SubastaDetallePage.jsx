import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { subastasApi } from '../api/subastas'
import EstadoBadge from '../components/EstadoBadge'
import FormularioPuja from '../components/FormularioPuja'
import HistorialPujas from '../components/HistorialPujas'
import { usePolling } from '../hooks/usePolling'

const formatoMoneda = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
})

const formatoFecha = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'long',
  timeStyle: 'short',
})

export default function SubastaDetallePage() {
  const { id } = useParams()
  const [subasta, setSubasta] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensajeEstado, setMensajeEstado] = useState('')
  const [errorEstado, setErrorEstado] = useState('')
  const [procesandoEstado, setProcesandoEstado] = useState(false)
  const [versionPujas, setVersionPujas] = useState(0)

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
    setProcesandoEstado(true)

    try {
      const actualizada = await accion(id)
      setSubasta(actualizada)
      setMensajeEstado(textoExito)
    } catch (excepcion) {
      setErrorEstado(excepcion.message)
    } finally {
      setProcesandoEstado(false)
    }
  }

  if (cargando) {
    return <p className="loading">Cargando subasta…</p>
  }

  if (error) {
    return (
      <section>
        <p className="message message-error">{error}</p>
        <Link to="/subastas" className="button button-secondary">
          Volver a subastas
        </Link>
      </section>
    )
  }

  if (!subasta) {
    return null
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/subastas">Subastas</Link>
            <span>/</span>
            <span>#{subasta.id}</span>
          </div>
          <h1 className="page-title">{subasta.obra.titulo}</h1>
          <p className="page-subtitle">
            {subasta.obra.artista} · Subasta #{subasta.id}
          </p>
        </div>
        <EstadoBadge estado={subasta.estado} />
      </div>

      {/* Control del Ciclo de Vida (Patrón State) */}
      <article className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2>Control del ciclo de vida ({subasta.estado})</h2>
        </div>

        {errorEstado && <p className="message message-error">{errorEstado}</p>}
        {mensajeEstado && <p className="message message-success">{mensajeEstado}</p>}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {subasta.estado === 'PROGRAMADA' && (
            <button
              type="button"
              className="button button-primary"
              disabled={procesandoEstado}
              onClick={() =>
                cambiarEstado(subastasApi.activar, 'La subasta ahora está ACTIVA.')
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
                cambiarEstado(subastasApi.cerrar, 'La subasta ha sido CERRADA.')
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

          {subasta.estado === 'ADJUDICADA' && (
            <p>
              Subasta finalizada y adjudicada al{' '}
              <strong>Usuario #{subasta.ganadorId}</strong> por{' '}
              <strong>
                {formatoMoneda.format(subasta.montoFinal ?? subasta.precioActual)}
              </strong>
              .
            </p>
          )}
        </div>
      </article>

      <div className="detail-grid">
        <article className="card">
          <div className="card-header">
            <h2>Datos de la subasta</h2>
          </div>
          <dl className="detail-list">
            <div>
              <dt>Tipo</dt>
              <dd>{subasta.tipoSubasta}</dd>
            </div>
            <div>
              <dt>Precio actual</dt>
              <dd className="money">{formatoMoneda.format(subasta.precioActual)}</dd>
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
              <dt>Incremento</dt>
              <dd>
                {subasta.tipoIncremento} · {subasta.valorIncremento}
                {subasta.tipoIncremento === 'PORCENTUAL' ? ' %' : ' S/'}
              </dd>
            </div>
            <div>
              <dt>Inicio</dt>
              <dd>{formatoFecha.format(new Date(subasta.fechaInicio))}</dd>
            </div>
            <div>
              <dt>Fin</dt>
              <dd>{formatoFecha.format(new Date(subasta.fechaFin))}</dd>
            </div>
            <div>
              <dt>Postor actual</dt>
              <dd>
                {subasta.postorActualId == null
                  ? 'Sin postor'
                  : `Usuario #${subasta.postorActualId}`}
              </dd>
            </div>
            {subasta.estado === 'ADJUDICADA' && (
              <>
                <div>
                  <dt>Ganador</dt>
                  <dd>Usuario #{subasta.ganadorId}</dd>
                </div>
                <div>
                  <dt>Monto final</dt>
                  <dd className="money">
                    {formatoMoneda.format(subasta.montoFinal)}
                  </dd>
                </div>
              </>
            )}
          </dl>
        </article>

        <article className="card">
          <div className="card-header">
            <h2>Obra</h2>
          </div>
          <dl className="detail-list">
            <div>
              <dt>Título</dt>
              <dd>{subasta.obra.titulo}</dd>
            </div>
            <div>
              <dt>Artista</dt>
              <dd>{subasta.obra.artista}</dd>
            </div>
            <div>
              <dt>Precio base</dt>
              <dd className="money">{formatoMoneda.format(subasta.obra.precioBase)}</dd>
            </div>
            <div>
              <dt>Propietario</dt>
              <dd>Usuario #{subasta.obra.propietarioId}</dd>
            </div>
            <div>
              <dt>Descripción</dt>
              <dd>{subasta.obra.descripcion || 'Sin descripción'}</dd>
            </div>
          </dl>
        </article>
      </div>

      <FormularioPuja subasta={subasta} alPujar={alPujar} />
      <HistorialPujas
        key={subasta.id}
        subastaId={subasta.id}
        version={versionPujas}
      />

      <p className="note">
        El precio y el historial se actualizan solos cada 4 segundos.
      </p>
    </section>
  )
}