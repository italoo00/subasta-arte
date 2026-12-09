import { useEffect, useState } from 'react'
import { usuariosApi } from '../api/usuarios'
import { setUsuarioActivoId } from '../utils/usuarioActivo'

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [verificandoId, setVerificandoId] = useState(null)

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
    cargarUsuarios()
  }, [])

  async function manejarRegistro(evento) {
    evento.preventDefault()
    setError('')
    setMensaje('')
    setEnviando(true)

    try {
      const creado = await usuariosApi.crear({
        username: username.trim(),
        email: email.trim(),
      })
      setUsername('')
      setEmail('')
      setMensaje(`Usuario "${creado.username}" registrado correctamente.`)
      setUsuarioActivoId(creado.id)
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
    setVerificandoId(id)

    try {
      const actualizado = await usuariosApi.verificar(id)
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

          <form onSubmit={manejarRegistro} className="form">
            <div className="form-group">
              <label htmlFor="username">Nombre de usuario</label>
              <input
                id="username"
                type="text"
                placeholder="Ej. antonioguerra"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                type="email"
                placeholder="Ej. antonio@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="button button-primary"
              disabled={enviando}
            >
              {enviando ? 'Registrando…' : 'Registrar usuario'}
            </button>
          </form>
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