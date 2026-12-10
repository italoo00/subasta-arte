const etiquetasEstado = {
  PROGRAMADA: 'Programada',
  ACTIVA: 'En curso',
  CERRADA: 'Cerrada',
  ADJUDICADA: 'Adjudicada',
}

export default function EstadoBadge({ estado }) {
  const clase = estado ? estado.toLowerCase() : 'desconocido'
  return (
    <span className={`badge badge-${clase}`}>
      {etiquetasEstado[estado] ?? estado ?? '—'}
    </span>
  )
}
