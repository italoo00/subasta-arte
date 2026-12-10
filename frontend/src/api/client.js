const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
).replace(/\/+$/, '')

export async function apiRequest(path, options = {}) {
  const { headers, ...rest } = options

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  })

  if (!response.ok) {
    let message = `Error ${response.status}`

    try {
      const body = await response.json()
      message = body.message || body.error || message
    } catch {
      // El cuerpo del error no era JSON; se conserva el mensaje por defecto.
    }

    throw new Error(message)
  }

  if (response.status === 204) {
    return null
  }

  const text = await response.text()
  return text ? JSON.parse(text) : null
}
