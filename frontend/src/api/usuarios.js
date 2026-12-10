import { apiRequest } from './client'

const RECURSO = '/usuarios'

export const usuariosApi = {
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
  verificar: (id, solicitanteId) =>
    apiRequest(`${RECURSO}/${id}/verificar`, {
      method: 'PUT',
      headers:
        solicitanteId == null
          ? undefined
          : { 'X-Usuario-Id': String(solicitanteId) },
    }),
}