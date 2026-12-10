import { useEffect, useState } from 'react'
import { usuariosApi } from '../api/usuarios'
import { useUsuarioActivoId } from '../hooks/useUsuarioActivoId'
import { setUsuarioActivoId } from '../utils/usuarioActivo'

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const [username, setUsername] = useState('')
  const [verificado, setVerificado] = useState('false')
  const [enviando, setEnviando] = useState(false)
  const [verificandoId, setVerificandoId] = useState(null)

  const usuarioActivoId = useUsuarioActivoId()
  const usuarioActivo =
    usuarios.find((usuario) => Number(usuario.id) === usuarioActivoId) ?? null
  const puedeRegistrar = Boolean(usuarioActivo?.verificado)

  function motivoBloqueo() {
    if (cargando) {
      return 'Verificando los permisos de tu cuenta…'
    }
    if (!usuarioActivoId) {
      return 'Elige un usuario verificado en el menú superior para habilitar el registro.'
    }
    if (!usuarioActivo) {
      return 'El usuario activo ya no está disponible. Elige otro en el menú superior.'
    }
    return `"${usuarioActivo.username}" no está verificado. Solo los usuarios verificados pueden registrar nuevos participantes.`
  }

  async function cargarUsuarios() {
    try {
      setError('')
      const datos = await usuariosApi.listar()
      setUsuarios(Array.isArray(datos) ? datos : [])
    } catch (excepcion) {
      setError(excepcion.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let activo = true

    usuariosApi
      .listar()
      .then((datos) => {
        if (activo) {
          setUsuarios(Array.isArray(datos) ? datos : [])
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

  async function manejarRegistro(evento) {
    evento.preventDefault()
    setError('')
    setMensaje('')
    setEnviando(true)

    try {
      const creado = await usuariosApi.crear(
        {
          username: username.trim(),
          verificado: verificado === 'true',
        },
        usuarioActivoId,
      )
      setUsername('')
      setVerificado('false')
      setMensaje(`Usuario "${creado.username}" registrado correctamente.`)
      if (!usuarioActivoId) {
        setUsuarioActivoId(creado.id)
      }
      await cargarUsuarios()
      window.dispatchEvent(new Event('usuarios-actualizados'))
    } catch (excepcion) {
      setError(excepcion.message)
    } finally {
      setEnviando(false)
    }
  }

  async function manejarVerificar(id) {
    setError('')
    setMensaje('')

    if (!puedeRegistrar) {
      setError(motivoBloqueo())
      return
    }

    setVerificandoId(id)

    try {
      const actualizado = await usuariosApi.verificar(id, usuarioActivoId)
      setMensaje(`Usuario "${actualizado.username}" verificado. Ya puede pujar.`)
      await cargarUsuarios()
      window.dispatchEvent(new Event('usuarios-actualizados'))
    } catch (excepcion) {
      setError(excepcion.message)
    } finally {
      setVerificandoId(null)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Usuarios</h1>
          <p className="page-subtitle">
            Registra participantes y verifica su cuenta para habilitar las pujas.
          </p>
        </div>
      </div>

      {error && <p className="message message-error">{error}</p>}
      {mensaje && <p className="message message-success">{mensaje}</p>}

      <div className="detail-grid">
        <article className="card">
          <div className="card-header">
            <h2>Registrar nuevo usuario</h2>
          </div>

          {puedeRegistrar ? (
            <form onSubmit={manejarRegistro}>
              <div className="form-grid">
                <div className="field full">
                  <label htmlFor="username">Nombre de usuario</label>
                  <input
                    id="username"
                    type="text"
                    placeholder="Ej. sofia.mendez"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    minLength={3}
                    maxLength={50}
                  />
                  <small className="muted">
                    El correo de contacto se genera automáticamente a partir del
                    nombre de usuario.
                  </small>
                </div>

                <div className="field full">
                  <label htmlFor="verificado">Estado de la cuenta</label>
                  <select
                    id="verificado"
                    value={verificado}
                    onChange={(e) => setVerificado(e.target.value)}
                  >
                    <option value="false">
                      No verificado — requiere verificación para pujar
                    </option>
                    <option value="true">
                      Verificado — puede pujar y registrar usuarios
                    </option>
                  </select>
                  <small className="muted">
                    Los usuarios verificados pueden pujar y registrar nuevos
                    participantes.
                  </small>
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={enviando}
                >
                  {enviando ? 'Registrando…' : 'Registrar usuario'}
                </button>
              </div>
            </form>
          ) : (
            <div className="empty-state">
              <strong>
                Solo los usuarios verificados pueden registrar nuevos
                participantes
              </strong>
              <span>{motivoBloqueo()}</span>
            </div>
          )}
        </article>

        <article className="card">
          <div className="card-header">
            <h2>Usuarios registrados ({usuarios.length})</h2>
          </div>

          {cargando ? (
            <p className="loading">Cargando usuarios…</p>
          ) : usuarios.length === 0 ? (
            <p>Aún no hay usuarios registrados.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id}>
                    <td>#{usuario.id}</td>
                    <td>{usuario.username}</td>
                    <td>{usuario.email}</td>
                    <td>
                      {usuario.verificado ? 'Verificado' : 'No verificado'}
                    </td>
                    <td>
                      {usuario.verificado ? (
                        <span>Listo para pujar</span>
                      ) : (
                        <button
                          type="button"
                          className="button button-secondary"
                          onClick={() => manejarVerificar(usuario.id)}
                          disabled={verificandoId === usuario.id}
                        >
                          {verificandoId === usuario.id
                            ? 'Verificando…'
                            : 'Verificar'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>
      </div>
    </section>
  )
}