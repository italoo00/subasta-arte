import { apiRequest } from './client'

const RECURSO = '/usuarios'

export const usuariosApi = {
  listar: () => apiRequest(RECURSO),
  obtener: (id) => apiRequest(`${RECURSO}/${id}`),
  crear: (datos) =>
    apiRequest(RECURSO, {
      method: 'POST',
      body: JSON.stringify(datos),
    }),
  verificar: (id) =>
    apiRequest(`${RECURSO}/${id}/verificar`, {
      method: 'PUT',
    }),
}