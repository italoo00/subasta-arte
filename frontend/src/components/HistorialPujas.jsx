import { useCallback, useEffect, useState } from 'react'
import { pujasApi } from '../api/pujas'
import { usePolling } from '../hooks/usePolling'
import './pujas.css'

const formatoMoneda = new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
})

const formatoFecha = new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'short',
    timeStyle: 'medium',
})

export default function HistorialPujas({ subastaId, version = 0 }) {
    const [pujas, setPujas] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    const cargar = useCallback(
        () =>
            pujasApi
                .listar(subastaId)
                .then((datos) => {
                    setPujas(datos)
                    setError('')
                })
                .catch((excepcion) => setError(excepcion.message))
                .finally(() => setCargando(false)),
        [subastaId],
    )

    // Al montar y luego cada 4 segundos
    usePolling(cargar)

    // Recarga inmediata cuando alguien puja
    useEffect(() => {
        if (version > 0) {
            cargar()
        }
    }, [version, cargar])

    return (
        <article className="card historial-card">
            <div className="card-header">
                <h2>Historial de pujas</h2>
            </div>

            {cargando && <p className="loading">Cargando pujas…</p>}
            {error && <p className="message message-error">{error}</p>}
            {!cargando && !error && pujas.length === 0 && (
                <p className="note">Todavía no hay pujas en esta subasta.</p>
            )}

            {pujas.length > 0 && (
                <ol className="historial-pujas">
                    {pujas.map((puja, indice) => (
                        <li key={puja.id} className={indice === 0 ? 'puja-mas-alta' : ''}>
                            <span className="puja-usuario">
                                {puja.username ?? `Usuario #${puja.usuarioId}`}
                            </span>
                            <span className="money">{formatoMoneda.format(puja.monto)}</span>
                            {indice === 0 && <span className="puja-etiqueta">Más alta</span>}
                            <span className="puja-fecha">
                                {formatoFecha.format(new Date(puja.fechaPuja))}
                            </span>
                        </li>
                    ))}
                </ol>
            )}
        </article>
    )
}