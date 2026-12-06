import { useEffect, useState } from 'react'
import { getUsuarioActivoId } from '../utils/usuarioActivo'

// Lee el usuario activo cada segundo, para detectar cuando se cambia desde el menú de arriba
export function useUsuarioActivoId() {
    const [usuarioId, setUsuarioId] = useState(() => getUsuarioActivoId())

    useEffect(() => {
        const intervalo = setInterval(() => setUsuarioId(getUsuarioActivoId()), 1000)
        return () => clearInterval(intervalo)
    }, [])

    return usuarioId
}