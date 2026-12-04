import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { obrasApi } from '../api/obras'
import { subastasApi } from '../api/subastas'
import EstadoBadge from '../components/EstadoBadge'
import FormSubasta from '../components/FormSubasta'

const formatoMoneda = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
})

const formatoFecha = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'short',
  timeStyle: 'short',
})

const estados = ['PROGRAMADA', 'ACTIVA', 'CERRADA', 'ADJUDICADA']

export default function SubastasPage() {
  const [subastas, setSubastas] = useState([])
  const [obras, setObras] = useState([])
  const [filtro, setFiltro] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const navigate = useNavigate()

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

  async function crear(datos) {
    setGuardando(true)
    setError('')
    setMensaje('')

    try {
      const subasta = await subastasApi.crear(datos)
      setMostrarFormulario(false)
      navigate(`/subastas/${subasta.id}`)
    } catch (excepcion) {
      setError(excepcion.message)
    } finally {
      setGuardando(false)
    }
  }

  async function eliminar(subasta) {
    const confirmado = window.confirm(
      `¿Eliminar la subasta #${subasta.id} de "${subasta.obra.titulo}"?`,
    )
    if (!confirmado) {
      return
    }

    setError('')
    setMensaje('')
    try {
      await subastasApi.eliminar(subasta.id)
      setMensaje('Subasta eliminada correctamente.')
      await cargarSubastas()
    } catch (excepcion) {
      setError(excepcion.message)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Subastas</h1>
          <p className="page-subtitle">
            Publica obras y consulta su estado, fechas y precio actual.
          </p>
        </div>
        <button
          type="button"
          className="button button-primary"
          onClick={() => {
            setMostrarFormulario(true)
            setError('')
            setMensaje('')
          }}
        >
          Nueva subasta
        </button>
      </div>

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

      <div className="card">
        <div className="toolbar">
          <label htmlFor="filtroEstado">Filtrar por estado</label>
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
                {estado}
              </option>
            ))}
          </select>
        </div>

        {cargando ? (
          <p className="loading">Cargando subastas…</p>
        ) : subastas.length === 0 ? (
          <div className="empty-state">
            <strong>No hay subastas para mostrar.</strong>
            <span>Crea una subasta o cambia el filtro de estado.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Obra</th>
                  <th>Estado</th>
                  <th>Precio actual</th>
                  <th>Tipo</th>
                  <th>Fechas</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {subastas.map((subasta) => (
                  <tr key={subasta.id}>
                    <td className="muted">#{subasta.id}</td>
                    <td>
                      <strong>{subasta.obra.titulo}</strong>
                      <div className="table-detail">{subasta.obra.artista}</div>
                    </td>
                    <td>
                      <EstadoBadge estado={subasta.estado} />
                    </td>
                    <td className="money">
                      {formatoMoneda.format(subasta.precioActual)}
                    </td>
                    <td>{subasta.tipoSubasta}</td>
                    <td className="muted">
                      <div>{formatoFecha.format(new Date(subasta.fechaInicio))}</div>
                      <div>{formatoFecha.format(new Date(subasta.fechaFin))}</div>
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
                              ? 'Eliminar subasta'
                              : 'Solo se pueden eliminar subastas PROGRAMADAS'
                          }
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
