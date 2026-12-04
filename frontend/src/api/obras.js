import { apiRequest } from './client'

const RECURSO = '/obras'

export const obrasApi = {
  listar: () => apiRequest(RECURSO),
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
}
