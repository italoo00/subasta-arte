import { createContext, useContext, useState } from 'react'

const UsuarioActualContext = createContext(null)

export function UsuarioActualProvider({ children }) {
    const [usuarioId, setUsuarioIdEstado] = useState(
        () => localStorage.getItem('usuarioId') ?? '',
    )

    // Cuando exista el login, se llama a esta función tras iniciar sesión
    const setUsuarioId = (valor) => {
        setUsuarioIdEstado(String(valor))
        localStorage.setItem('usuarioId', String(valor))
    }

    return (
        <UsuarioActualContext.Provider value={{ usuarioId, setUsuarioId }}>
            {children}
        </UsuarioActualContext.Provider>
    )
}

export function useUsuarioActual() {
    const contexto = useContext(UsuarioActualContext)
    if (!contexto) {
        throw new Error('useUsuarioActual debe usarse dentro de UsuarioActualProvider')
    }
    return contexto
}