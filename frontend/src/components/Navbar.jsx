import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { usuariosApi } from '../api/usuarios'
import { getUsuarioActivoId, setUsuarioActivoId } from '../utils/usuarioActivo'
import CampanaNotificaciones from './CampanaNotificaciones'

function etiquetaUsuario(usuario) {
  const estado = usuario.verificado ? 'Verificado' : 'No verificado'
  return `${usuario.username} (${estado})`
}

export default function Navbar() {
  const [usuarios, setUsuarios] = useState([])
  const [usuarioActivoId, setUsuarioActivoIdState] = useState(
    () => getUsuarioActivoId() ?? '',
  )
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true)
  const [errorUsuarios, setErrorUsuarios] = useState('')

  useEffect(() => {
    let activo = true

    function cargar() {
      usuariosApi
        .listar()
        .then((datos) => {
          if (!activo) {
            return
          }

          const lista = Array.isArray(datos) ? datos : []
          setUsuarios(lista)
          setErrorUsuarios('')

          if (lista.length === 0) {
            setUsuarioActivoIdState('')
            setUsuarioActivoId(null)
            return
          }

          const guardado = getUsuarioActivoId()
          const existeGuardado = lista.some((usuario) => usuario.id === guardado)
          const seleccionado = existeGuardado ? guardado : lista[0].id

          setUsuarioActivoIdState(seleccionado)
          setUsuarioActivoId(seleccionado)
        })
        .catch((excepcion) => {
          if (activo) {
            setErrorUsuarios(excepcion.message)
            setUsuarioActivoIdState('')
          }
        })
        .finally(() => {
          if (activo) {
            setCargandoUsuarios(false)
          }
        })
    }

    cargar()
    window.addEventListener('usuarios-actualizados', cargar)

    return () => {
      activo = false
      window.removeEventListener('usuarios-actualizados', cargar)
    }
  }, [])

  function cambiarUsuario(evento) {
    const id = Number(evento.target.value)
    setUsuarioActivoIdState(id)
    setUsuarioActivoId(id || null)
  }

  const sinUsuarios = !cargandoUsuarios && usuarios.length === 0

  const usuarioActivo = usuarios.find(
    (usuario) => Number(usuario.id) === Number(usuarioActivoId),
  )
  const estadoUsuario = cargandoUsuarios
    ? 'cargando'
    : usuarioActivo
      ? usuarioActivo.verificado
        ? 'verificado'
        : 'sin-verificar'
      : 'sin-usuario'

  return (
    <header className="navbar">
      <NavLink
        to="/subastas"
        className="brand"
        aria-label="Subasta de Arte — ir a Subastas"
      >
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" role="presentation" focusable="false">
            <defs>
              <linearGradient
                id="brand-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#d8c2c7" />
                <stop offset="52%" stopColor="#a97a88" />
                <stop offset="100%" stopColor="#7a4658" />
              </linearGradient>
            </defs>
            <rect
              x="4.5"
              y="4.5"
              width="31"
              height="31"
              rx="8"
              fill="none"
              stroke="url(#brand-gradient)"
              strokeWidth="1.4"
            />
            <path
              d="M12.5 27.5 20 12.5l7.5 15"
              fill="none"
              stroke="url(#brand-gradient)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16.2 23.2h7.6"
              fill="none"
              stroke="url(#brand-gradient)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="brand-copy">
          <span className="brand-name">Subasta de Arte</span>
          <span className="brand-tagline">Casa de subastas</span>
        </span>
      </NavLink>

      <div className="navbar-actions">
        <nav className="navbar-links" aria-label="Navegación principal">
          <NavLink
            to="/obras"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Obras
          </NavLink>
          <NavLink
            to="/subastas"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Subastas
          </NavLink>
          <NavLink
            to="/usuarios"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Usuarios
          </NavLink>
        </nav>

        <div className="usuario-activo">
          <span
            className={`usuario-activo-dot usuario-activo-dot-${estadoUsuario}`}
            title={
              estadoUsuario === 'verificado'
                ? 'Usuario verificado'
                : estadoUsuario === 'sin-verificar'
                  ? 'Usuario no verificado'
                  : 'Sin usuario activo'
            }
            aria-hidden="true"
          />
          <label htmlFor="usuarioActivo">Usuario activo:</label>
          <select
            id="usuarioActivo"
            value={usuarioActivoId}
            onChange={cambiarUsuario}
            disabled={cargandoUsuarios || sinUsuarios}
            title={errorUsuarios || undefined}
            aria-label="Usuario activo"
          >
            {cargandoUsuarios && <option value="">Cargando…</option>}

            {sinUsuarios && (
              <option value="">
                {errorUsuarios ? 'No disponible' : 'Sin usuarios'}
              </option>
            )}

            {!cargandoUsuarios &&
              usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {etiquetaUsuario(usuario)}
                </option>
              ))}
          </select>
        </div>
      </div>
      <CampanaNotificaciones />
    </header>
  )
}