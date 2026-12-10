package com.subasta.service;

import com.subasta.dto.NotificacionResponse;
import com.subasta.entity.Notificacion;
import com.subasta.repository.NotificacionRepository;
import com.subasta.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class NotificacionService {

    private final NotificacionRepository notificacionRepository;
    private final UsuarioRepository usuarioRepository;

    public NotificacionService(NotificacionRepository notificacionRepository,
            UsuarioRepository usuarioRepository) {
        this.notificacionRepository = notificacionRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public List<NotificacionResponse> listar(Long usuarioId, boolean soloNoLeidas) {
        verificarUsuario(usuarioId);
        List<Notificacion> lista = soloNoLeidas
                ? notificacionRepository.findByUsuarioIdAndLeidaFalseOrderByFechaDesc(usuarioId)
                : notificacionRepository.findByUsuarioIdOrderByFechaDesc(usuarioId);
        return lista.stream().map(this::convertir).toList();
    }

    @Transactional
    public NotificacionResponse marcarLeida(Long usuarioId, Long notificacionId) {
        // Solo se puede marcar una notificación que pertenezca a ese usuario
        Notificacion notificacion = notificacionRepository.findById(notificacionId)
                .filter(n -> n.getUsuario().getId().equals(usuarioId))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Notificación no encontrada"));
        notificacion.setLeida(true);
        return convertir(notificacionRepository.save(notificacion));
    }

    @Transactional
    public int marcarTodasLeidas(Long usuarioId) {
        verificarUsuario(usuarioId);
        List<Notificacion> pendientes = notificacionRepository.findByUsuarioIdAndLeidaFalseOrderByFechaDesc(usuarioId);
        pendientes.forEach(n -> n.setLeida(true));
        notificacionRepository.saveAll(pendientes);
        return pendientes.size();
    }

    private void verificarUsuario(Long usuarioId) {
        if (!usuarioRepository.existsById(usuarioId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "El usuario no existe");
        }
    }

    private NotificacionResponse convertir(Notificacion notificacion) {
        NotificacionResponse response = new NotificacionResponse();
        response.setId(notificacion.getId());
        response.setSubastaId(notificacion.getSubasta().getId());
        response.setMensaje(notificacion.getMensaje());
        response.setFecha(notificacion.getFecha());
        response.setLeida(notificacion.isLeida());
        return response;
    }
}