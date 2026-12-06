import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { notificacionesApi } from '../api/notificaciones'
import { useUsuarioActual } from '../context/UsuarioActualContext'
import { usePolling } from '../hooks/usePolling'
import './pujas.css'

const formatoFecha = new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'short',
    timeStyle: 'short',
})

function Campana({ usuarioId }) {
    const navegar = useNavigate()
    const [notificaciones, setNotificaciones] = useState([])
    const [abierto, setAbierto] = useState(false)
    const contenedor = useRef(null)

    // Consulta las notificaciones al montar y luego cada 5 segundos
    usePolling(
        () =>
            notificacionesApi
                .listar(usuarioId)
                .then(setNotificaciones)
                .catch(() => { }),
        5000,
    )

    // Cierra el panel al hacer clic fuera de él
    useEffect(() => {
        function alHacerClic(evento) {
            if (contenedor.current && !contenedor.current.contains(evento.target)) {
                setAbierto(false)
            }
        }
        document.addEventListener('mousedown', alHacerClic)
        return () => document.removeEventListener('mousedown', alHacerClic)
    }, [])

    const sinLeer = notificaciones.filter((n) => !n.leida).length

    async function marcarTodas() {
        await notificacionesApi.marcarTodasLeidas(usuarioId).catch(() => { })
        setNotificaciones((lista) => lista.map((n) => ({ ...n, leida: true })))
    }

    async function abrirNotificacion(notificacion) {
        if (!notificacion.leida) {
            await notificacionesApi.marcarLeida(usuarioId, notificacion.id).catch(() => { })
            setNotificaciones((lista) =>
                lista.map((n) => (n.id === notificacion.id ? { ...n, leida: true } : n)),
            )
        }
        setAbierto(false)
        navegar(`/subastas/${notificacion.subastaId}`)
    }

    return (
        <div className="campana" ref={contenedor}>
            <button
                type="button"
                className="campana-boton"
                onClick={() => setAbierto((valor) => !valor)}
                aria-label={`Notificaciones, ${sinLeer} sin leer`}
            >
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
                    <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
                </svg>
                {sinLeer > 0 && <span className="campana-contador">{sinLeer}</span>}
            </button>

            {abierto && (
                <div className="campana-panel">
                    <div className="campana-encabezado">
                        <strong>Notificaciones</strong>
                        {sinLeer > 0 && (
                            <button type="button" className="campana-enlace" onClick={marcarTodas}>
                                Marcar todas como leídas
                            </button>
                        )}
                    </div>

                    {notificaciones.length === 0 ? (
                        <p className="campana-vacio">No tienes notificaciones.</p>
                    ) : (
                        <ul className="campana-lista">
                            {notificaciones.slice(0, 20).map((notificacion) => (
                                <li key={notificacion.id}>
                                    <button
                                        type="button"
                                        className={`campana-item${notificacion.leida ? '' : ' sin-leer'}`}
                                        onClick={() => abrirNotificacion(notificacion)}
                                    >
                                        <span>{notificacion.mensaje}</span>
                                        <small>{formatoFecha.format(new Date(notificacion.fecha))}</small>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    )
}

export default function CampanaNotificaciones() {
    const { usuarioId } = useUsuarioActual()

    // Sin usuario, no se muestra. Con la key, al cambiar de usuario se reinicia todo.
    if (!usuarioId) {
        return null
    }
    return <Campana key={usuarioId} usuarioId={usuarioId} />
}