import { apiRequest } from './client'

const RECURSO = '/subastas'

export const subastasApi = {
  listar: (estado) => {
    const query = estado ? `?estado=${encodeURIComponent(estado)}` : ''
    return apiRequest(`${RECURSO}${query}`)
  },
  obtener: (id) => apiRequest(`${RECURSO}/${id}`),
  crear: (datos, solicitanteId) =>
    apiRequest(RECURSO, {
      method: 'POST',
      body: JSON.stringify(datos),
      headers:
        solicitanteId == null
          ? undefined
          : { 'X-Usuario-Id': String(solicitanteId) },
    }),
  actualizar: (id, datos, solicitanteId) =>
    apiRequest(`${RECURSO}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
      headers:
        solicitanteId == null
          ? undefined
          : { 'X-Usuario-Id': String(solicitanteId) },
    }),
  eliminar: (id, solicitanteId) =>
    apiRequest(`${RECURSO}/${id}`, {
      method: 'DELETE',
      headers:
        solicitanteId == null
          ? undefined
          : { 'X-Usuario-Id': String(solicitanteId) },
    }),
  activar: (id, solicitanteId) =>
    apiRequest(`${RECURSO}/${id}/activar`, {
      method: 'PUT',
      headers:
        solicitanteId == null
          ? undefined
          : { 'X-Usuario-Id': String(solicitanteId) },
    }),
  cerrar: (id, solicitanteId) =>
    apiRequest(`${RECURSO}/${id}/cerrar`, {
      method: 'PUT',
      headers:
        solicitanteId == null
          ? undefined
          : { 'X-Usuario-Id': String(solicitanteId) },
    }),
  adjudicar: (id, solicitanteId) =>
    apiRequest(`${RECURSO}/${id}/adjudicar`, {
      method: 'PUT',
      headers:
        solicitanteId == null
          ? undefined
          : { 'X-Usuario-Id': String(solicitanteId) },
    }),
}