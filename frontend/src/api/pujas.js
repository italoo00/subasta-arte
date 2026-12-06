import { apiRequest } from './client'

export const pujasApi = {
    listar: (subastaId) => apiRequest(`/subastas/${subastaId}/pujas`),
}