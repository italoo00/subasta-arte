export default function EstadoBadge({ estado }) {
  const clase = estado ? estado.toLowerCase() : 'desconocido'
  return <span className={`badge badge-${clase}`}>{estado || '—'}</span>
}
