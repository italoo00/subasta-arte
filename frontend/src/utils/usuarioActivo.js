export const USUARIO_ACTIVO_STORAGE_KEY = 'usuarioActivoId'

function normalizarId(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return null
  }

  const id = Number(valor)
  return Number.isInteger(id) && id > 0 ? id : null
}

/**
 * Devuelve el ID numérico del usuario activo guardado en localStorage,
 * o null si no existe o el valor almacenado no es válido.
 */
export function getUsuarioActivoId() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const valor = window.localStorage.getItem(USUARIO_ACTIVO_STORAGE_KEY)
    return normalizarId(valor)
  } catch {
    // localStorage puede estar bloqueado por el navegador o en modo privado.
    return null
  }
}

/**
 * Guarda el ID del usuario activo. Si recibe un valor inválido, limpia la clave.
 * Devuelve el ID normalizado que quedó almacenado, o null.
 */
export function setUsuarioActivoId(id) {
  const normalizado = normalizarId(id)

  if (typeof window === 'undefined') {
    return normalizado
  }

  try {
    if (normalizado === null) {
      window.localStorage.removeItem(USUARIO_ACTIVO_STORAGE_KEY)
    } else {
      window.localStorage.setItem(
        USUARIO_ACTIVO_STORAGE_KEY,
        String(normalizado),
      )
    }
  } catch {
    // Si localStorage no está disponible, la interfaz sigue funcionando en memoria.
  }

  return normalizado
}
