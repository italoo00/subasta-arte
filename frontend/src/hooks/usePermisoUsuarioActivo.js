import { useEffect, useState } from 'react'
import { usuariosApi } from '../api/usuarios'
import { useUsuarioActivoId } from './useUsuarioActivoId'

/**
 * Resuelve el usuario seleccionado en el menú superior y si puede realizar
 * acciones reservadas a cuentas verificadas.
 */
export function usePermisoUsuarioActivo() {
  const usuarioActivoId = useUsuarioActivoId()
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true

    function cargar() {
      usuariosApi
        .listar()
        .then((datos) => {
          if (activo) {
            setUsuarios(Array.isArray(datos) ? datos : [])
          }
        })
        .catch(() => {
          if (activo) {
            setUsuarios([])
          }
        })
        .finally(() => {
          if (activo) {
            setCargando(false)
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

  const usuarioActivo =
    usuarios.find(
      (usuario) => Number(usuario.id) === Number(usuarioActivoId),
    ) ?? null

  return {
    usuarioActivoId,
    usuarioActivo,
    cargando,
    puedeGestionar: Boolean(usuarioActivo?.verificado),
  }
}
