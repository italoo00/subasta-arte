import { apiRequest } from './client'

const RECURSO = '/usuarios'

export const usuariosApi = {
  listar: () => apiRequest(RECURSO),
}
