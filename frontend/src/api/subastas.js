import { apiRequest } from './client'

const RECURSO = '/subastas'

export const subastasApi = {
  listar: (estado) => {
    const query = estado ? `?estado=${encodeURIComponent(estado)}` : ''
    return apiRequest(`${RECURSO}${query}`)
  },
  obtener: (id) => apiRequest(`${RECURSO}/${id}`),
  crear: (datos) =>
    apiRequest(RECURSO, {
      method: 'POST',
      body: JSON.stringify(datos),
    }),
  actualizar: (id, datos) =>
    apiRequest(`${RECURSO}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    }),
  eliminar: (id) =>
    apiRequest(`${RECURSO}/${id}`, {
      method: 'DELETE',
    }),
  activar: (id) =>
    apiRequest(`${RECURSO}/${id}/activar`, {
      method: 'PUT',
    }),
  cerrar: (id) =>
    apiRequest(`${RECURSO}/${id}/cerrar`, {
      method: 'PUT',
    }),
  adjudicar: (id) =>
    apiRequest(`${RECURSO}/${id}/adjudicar`, {
      method: 'PUT',
    }),
}