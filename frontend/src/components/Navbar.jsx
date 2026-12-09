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

  return (
    <header className="navbar">
      <NavLink to="/obras" className="brand">
        <span className="brand-mark">SA</span>
        <span>Subasta de Arte</span>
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