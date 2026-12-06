import { useEffect, useRef } from 'react'

// Ejecuta `funcion` cada `milisegundos`. Por defecto también la ejecuta al montar.
export function usePolling(funcion, milisegundos = 4000, alMontar = true) {
    const ultima = useRef(funcion)

    useEffect(() => {
        ultima.current = funcion
    })

    useEffect(() => {
        if (alMontar) {
            ultima.current()
        }
        const intervalo = setInterval(() => ultima.current(), milisegundos)
        return () => clearInterval(intervalo)
    }, [milisegundos, alMontar])
}