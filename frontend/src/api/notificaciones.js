import { apiRequest } from './client'

export const notificacionesApi = {
    listar: (usuarioId) => apiRequest(`/usuarios/${usuarioId}/notificaciones`),
    marcarLeida: (usuarioId, notificacionId) =>
        apiRequest(`/usuarios/${usuarioId}/notificaciones/${notificacionId}/leida`, {
            method: 'PUT',
        }),
    marcarTodasLeidas: (usuarioId) =>
        apiRequest(`/usuarios/${usuarioId}/notificaciones/leidas`, {
            method: 'PUT',
        }),
}