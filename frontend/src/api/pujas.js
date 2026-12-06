import { apiRequest } from './client'

export const pujasApi = {
    listar: (subastaId) => apiRequest(`/subastas/${subastaId}/pujas`),
    pujar: (subastaId, datos) =>
        apiRequest(`/subastas/${subastaId}/pujas`, {
            method: 'POST',
            body: JSON.stringify(datos),
        }),
}