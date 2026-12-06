import { NavLink } from 'react-router-dom'
import CampanaNotificaciones from './CampanaNotificaciones'

export default function Navbar() {
  return (
    <header className="navbar">
      <NavLink to="/obras" className="brand">
        <span className="brand-mark">SA</span>
        <span>Subasta de Arte</span>
      </NavLink>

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
      </nav>

      <CampanaNotificaciones />
    </header>
  )
}