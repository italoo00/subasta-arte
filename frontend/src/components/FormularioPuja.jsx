import { useState } from 'react'
import { pujasApi } from '../api/pujas'
import { getUsuarioActivoId } from '../utils/usuarioActivo'
import './pujas.css'

const formatoMoneda = new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
})

// el backend es quien valida el mínimo real
function calcularMinimo(subasta) {
    const precio = Number(subasta.precioActual)
    const valor = Number(subasta.valorIncremento)
    if (subasta.tipoIncremento === 'PORCENTUAL') {
        return Math.round(precio * (1 + valor / 100) * 100) / 100
    }
    return precio + valor
}

export default function FormularioPuja({ subasta, alPujar }) {
    const [monto, setMonto] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState('')
    const [exito, setExito] = useState('')

    if (subasta.estado !== 'ACTIVA') {
        return (
            <article className="card form-puja-card">
                <div className="card-header">
                    <h2>Pujar</h2>
                </div>
                <p className="note">
                    Solo se puede pujar cuando la subasta está ACTIVA. Estado actual:{' '}
                    {subasta.estado}.
                </p>
            </article>
        )
    }

    const minimo = calcularMinimo(subasta)

    async function enviar(evento) {
        evento.preventDefault()
        setError('')
        setExito('')

        const usuarioId = getUsuarioActivoId()
        if (!usuarioId) {
            setError('Elige con qué usuario ingresas en el menú de arriba.')
            return
        }

        setEnviando(true)
        try {
            await pujasApi.pujar(subasta.id, { usuarioId, monto: Number(monto) })
            setMonto('')
            setExito('¡Puja registrada!')
            await alPujar()
        } catch (excepcion) {
            setError(excepcion.message)
        } finally {
            setEnviando(false)
        }
    }

    return (
        <article className="card form-puja-card">
            <div className="card-header">
                <h2>Pujar</h2>
            </div>

            <form className="form-puja" onSubmit={enviar}>
                <p className="form-puja-ayuda">
                    Puja mínima: <strong className="money">{formatoMoneda.format(minimo)}</strong>
                </p>
                <div className="form-puja-fila">
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={monto}
                        onChange={(e) => setMonto(e.target.value)}
                        placeholder="Tu puja en S/"
                        required
                    />
                    <button type="submit" className="button button-primary" disabled={enviando}>
                        {enviando ? 'Enviando…' : 'Pujar'}
                    </button>
                </div>
                {error && <p className="message message-error">{error}</p>}
                {exito && <p className="puja-ok">{exito}</p>}
            </form>
        </article>
    )
}