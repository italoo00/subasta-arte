import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { obrasApi } from '../api/obras'
import { subastasApi } from '../api/subastas'
import EstadoBadge from '../components/EstadoBadge'
import FormSubasta from '../components/FormSubasta'
import ObraImagen from '../components/ObraImagen'
import { usePermisoUsuarioActivo } from '../hooks/usePermisoUsuarioActivo'

const formatoMoneda = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
})

const formatoFecha = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'short',
  timeStyle: 'short',
})

const estados = ['PROGRAMADA', 'ACTIVA', 'CERRADA', 'ADJUDICADA']

const etiquetasEstado = {
  PROGRAMADA: 'Programada',
  ACTIVA: 'En curso',
  CERRADA: 'Cerrada',
  ADJUDICADA: 'Adjudicada',
}

const etiquetasModalidad = {
  NORMAL: 'Subasta abierta',
  RESERVA: 'Con precio de reserva',
}

const gradientes = ['gradiente-0', 'gradiente-1', 'gradiente-2', 'gradiente-3']

function aNumero(valor) {
  const numero = Number(valor)
  return Number.isFinite(numero) ? numero : 0
}

function claseGradiente(subasta) {
  const id = aNumero(subasta.obra?.id ?? subasta.id)
  return gradientes[Math.abs(Math.trunc(id)) % gradientes.length]
}

function formatearCuentaRegresiva(fechaFin, ahora) {
  const fin = new Date(fechaFin).getTime()
  if (!Number.isFinite(fin)) {
    return null
  }

  const restante = fin - ahora
  if (restante <= 0) {
    return 'Finalizada'
  }

  const totalSegundos = Math.floor(restante / 1000)
  const horas = Math.floor(totalSegundos / 3600)
  const minutos = Math.floor((totalSegundos % 3600) / 60)
  const segundos = totalSegundos % 60

  return `Termina en ${horas}h ${String(minutos).padStart(2, '0')}m ${String(
    segundos,
  ).padStart(2, '0')}s`
}

function CuentaRegresiva({ fechaFin, ahora }) {
  const texto = formatearCuentaRegresiva(fechaFin, ahora)
  if (!texto) {
    return null
  }

  const expirada = texto === 'Finalizada'

  return (
    <span className={`countdown${expirada ? ' countdown-expirado' : ''}`}>
      {texto}
    </span>
  )
}

export default function SubastasPage() {
  const [subastas, setSubastas] = useState([])
  const [obras, setObras] = useState([])
  const [filtro, setFiltro] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [vista, setVista] = useState('tabla')
  const [ahora, setAhora] = useState(() => Date.now())
  const navigate = useNavigate()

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
      return 'Elige un usuario en el menú superior para abrir subastas.'
    }
    if (!usuarioActivo) {
      return 'El usuario activo ya no está disponible. Elige otro en el menú superior.'
    }
    return `"${usuarioActivo.username}" no está verificado. Solo los usuarios verificados pueden crear nuevas subastas.`
  }

  function abrirNueva() {
    setMensaje('')
    if (!puedeGestionar) {
      setError(motivoBloqueo())
      return
    }
    setMostrarFormulario(true)
    setError('')
  }

  const cargarSubastas = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setSubastas(await subastasApi.listar(filtro))
    } catch (excepcion) {
      setError(excepcion.message)
    } finally {
      setCargando(false)
    }
  }, [filtro])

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

    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    let activo = true

    subastasApi
      .listar(filtro)
      .then((datos) => {
        if (activo) {
          setSubastas(datos)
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
  }, [filtro])

  useEffect(() => {
    const intervalo = window.setInterval(() => {
      setAhora(Date.now())
    }, 1000)

    return () => window.clearInterval(intervalo)
  }, [])

  async function crear(datos) {
    setGuardando(true)
    setError('')
    setMensaje('')

    try {
      const subasta = await subastasApi.crear(datos, usuarioActivoId)
      setMostrarFormulario(false)
      navigate(`/subastas/${subasta.id}`)
    } catch (excepcion) {
      setError(excepcion.message)
    } finally {
      setGuardando(false)
    }
  }

  const subastasActivas = subastas.filter(
    (subasta) => subasta.estado === 'ACTIVA',
  )
  const totalActivas = subastasActivas.length
  const totalProgramadas = subastas.filter(
    (subasta) => subasta.estado === 'PROGRAMADA',
  ).length
  const montoActivas = subastasActivas.reduce((total, subasta) => {
    return total + aNumero(subasta.precioActual ?? subasta.precio_actual)
  }, 0)

  async function eliminar(subasta) {
    setError('')
    setMensaje('')
    if (!puedeGestionar) {
      setError(motivoBloqueo())
      return
    }

    const confirmado = window.confirm(
      `¿Retirar de la sala el lote #${subasta.id} de "${subasta.obra.titulo}"?`,
    )
    if (!confirmado) {
      return
    }

    try {
      await subastasApi.eliminar(subasta.id, usuarioActivoId)
      setMensaje('El lote se retiró de la sala de subastas.')
      await cargarSubastas()
    } catch (excepcion) {
      setError(excepcion.message)
    }
  }

  return (
    <section>
      <header className="page-hero">
        <div className="page-hero-copy">
          <span className="page-hero-badge">Sesiones y lotes</span>
          <h1 className="page-hero-title">Sala de Subastas</h1>
          <p className="page-hero-subtitle">
            Administra los lotes y sigue la puja actual.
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
          Abrir nueva subasta
        </button>
      </header>

      {error && <p className="message message-error">{error}</p>}
      {mensaje && <p className="message message-success">{mensaje}</p>}

      {mostrarFormulario && (
        <FormSubasta
          obras={obras}
          onGuardar={crear}
          onCancelar={() => setMostrarFormulario(false)}
          guardando={guardando}
        />
      )}

      <div className="metricas-grid">
        <article className="metrica-card">
          <span className="metrica-label">Sesiones activas</span>
          <strong className="metrica-valor">{totalActivas}</strong>
        </article>
        <article className="metrica-card">
          <span className="metrica-label">Sesiones programadas</span>
          <strong className="metrica-valor">{totalProgramadas}</strong>
        </article>
        <article className="metrica-card metrica-card-destacada">
          <span className="metrica-label">Pujas en curso</span>
          <strong className="metrica-valor money">
            {formatoMoneda.format(montoActivas)}
          </strong>
        </article>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filtro">
            <label htmlFor="filtroEstado">Estado de la sala</label>
            <select
              id="filtroEstado"
              value={filtro}
              onChange={(evento) => {
                setCargando(true)
                setError('')
                setFiltro(evento.target.value)
              }}
            >
              <option value="">Todos</option>
              {estados.map((estado) => (
                <option key={estado} value={estado}>
                  {etiquetasEstado[estado]}
                </option>
              ))}
            </select>
          </div>

          <div
            className="vista-toggle"
            role="group"
            aria-label="Vista de subastas"
          >
            <button
              type="button"
              className={vista === 'tabla' ? 'active' : ''}
              onClick={() => setVista('tabla')}
              aria-pressed={vista === 'tabla'}
            >
              Vista Tabla
            </button>
            <button
              type="button"
              className={vista === 'tarjetas' ? 'active' : ''}
              onClick={() => setVista('tarjetas')}
              aria-pressed={vista === 'tarjetas'}
            >
              Vista Tarjetas
            </button>
          </div>
        </div>

        {cargando ? (
          <p className="loading">Preparando la sala…</p>
        ) : subastas.length === 0 ? (
          <div className="empty-state">
            <strong>No hay subastas en este estado.</strong>
            <span>Ajusta el filtro o abre una nueva sala de subastas.</span>
          </div>
        ) : vista === 'tarjetas' ? (
          <div className="subastas-grid">
            {subastas.map((subasta) => (
              <article className="subasta-card" key={subasta.id}>
                <div className={`subasta-card-cover ${claseGradiente(subasta)}`}>
                  <ObraImagen
                    url={subasta.obra.imagenUrl}
                    titulo={subasta.obra.titulo}
                    variante="cover"
                  />
                  <EstadoBadge estado={subasta.estado} />
                </div>
                <div className="subasta-card-body">
                  <div>
                    <span className="subasta-card-lote">Lote #{subasta.id}</span>
                    <h3 className="subasta-card-title">{subasta.obra.titulo}</h3>
                    <p className="subasta-card-artist">{subasta.obra.artista}</p>
                  </div>
                  <div className="subasta-card-price">
                    <span className="subasta-card-label">Puja actual</span>
                    <strong className="money">
                      {formatoMoneda.format(
                        aNumero(subasta.precioActual ?? subasta.precio_actual),
                      )}
                    </strong>
                  </div>
                  {subasta.estado === 'ACTIVA' && (
                    <CuentaRegresiva fechaFin={subasta.fechaFin} ahora={ahora} />
                  )}
                  <div className="subasta-card-footer">
                    <span className="muted">
                      {etiquetasModalidad[subasta.tipoSubasta] ??
                        subasta.tipoSubasta}
                    </span>
                    <Link
                      to={`/subastas/${subasta.id}`}
                      className="button button-small button-secondary"
                    >
                      Ver
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Lote</th>
                  <th>Pieza</th>
                  <th>Estado</th>
                  <th>Puja actual</th>
                  <th>Modalidad</th>
                  <th>Calendario</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {subastas.map((subasta) => (
                  <tr key={subasta.id}>
                    <td className="muted lote-id">Lote #{subasta.id}</td>
                    <td>
                      <div className="obra-cell">
                        <ObraImagen
                          url={subasta.obra.imagenUrl}
                          titulo={subasta.obra.titulo}
                          variante="thumb"
                        />
                        <div className="obra-cell-texto">
                          <strong>{subasta.obra.titulo}</strong>
                          <div className="table-detail">{subasta.obra.artista}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <EstadoBadge estado={subasta.estado} />
                    </td>
                    <td className="money">
                      {formatoMoneda.format(
                        aNumero(subasta.precioActual ?? subasta.precio_actual),
                      )}
                    </td>
                    <td>
                      {etiquetasModalidad[subasta.tipoSubasta] ??
                        subasta.tipoSubasta}
                    </td>
                    <td className="muted">
                      <div>{formatoFecha.format(new Date(subasta.fechaInicio))}</div>
                      <div>{formatoFecha.format(new Date(subasta.fechaFin))}</div>
                      {subasta.estado === 'ACTIVA' && (
                        <CuentaRegresiva
                          fechaFin={subasta.fechaFin}
                          ahora={ahora}
                        />
                      )}
                    </td>
                    <td>
                      <div className="actions">
                        <Link
                          to={`/subastas/${subasta.id}`}
                          className="button button-small button-secondary"
                        >
                          Ver
                        </Link>
                        <button
                          type="button"
                          className="button button-small button-danger"
                          onClick={() => eliminar(subasta)}
                          disabled={subasta.estado !== 'PROGRAMADA'}
                          title={
                            subasta.estado === 'PROGRAMADA'
                              ? 'Retirar el lote de la sala'
                              : 'Solo se pueden retirar lotes PROGRAMADOS'
                          }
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
