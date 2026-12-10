import { apiRequest } from './client'

const RECURSO = '/obras'

export const obrasApi = {
  listar: () => apiRequest(RECURSO),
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
}
