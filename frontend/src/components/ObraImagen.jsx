import { useState } from 'react'

function iniciales(titulo) {
  const palabras = (titulo || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (palabras.length === 0) {
    return 'OA'
  }

  if (palabras.length === 1) {
    return palabras[0].slice(0, 2).toUpperCase()
  }

  return `${palabras[0][0]}${palabras[1][0]}`.toUpperCase()
}

export default function ObraImagen({
  url,
  titulo,
  variante = 'thumb',
  className = '',
}) {
  const [urlFallida, setUrlFallida] = useState(null)
  const urlNormalizada = typeof url === 'string' ? url.trim() : ''
  const mostrarImagen =
    Boolean(urlNormalizada) && urlNormalizada !== urlFallida

  const clases = ['obra-imagen', `obra-imagen-${variante}`, className]
    .filter(Boolean)
    .join(' ')

  if (mostrarImagen) {
    return (
      <img
        src={urlNormalizada}
        alt={titulo ? `Imagen de la pieza ${titulo}` : 'Imagen de la pieza'}
        className={clases}
        loading="lazy"
        onError={() => setUrlFallida(urlNormalizada)}
      />
    )
  }

  return (
    <div
      className={`${clases} obra-imagen-fallback`}
      role="img"
      aria-label={titulo ? `Sin imagen de ${titulo}` : 'Sin imagen'}
    >
      <span aria-hidden="true">{iniciales(titulo)}</span>
    </div>
  )
}
