package com.subasta.controller;

import com.subasta.dto.NotificacionResponse;
import com.subasta.service.NotificacionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios/{usuarioId}/notificaciones")
public class NotificacionController {

    private final NotificacionService notificacionService;

    public NotificacionController(NotificacionService notificacionService) {
        this.notificacionService = notificacionService;
    }

    @GetMapping
    public List<NotificacionResponse> listar(
            @PathVariable Long usuarioId,
            @RequestParam(defaultValue = "false") boolean soloNoLeidas) {
        return notificacionService.listar(usuarioId, soloNoLeidas);
    }

    @PutMapping("/{notificacionId}/leida")
    public NotificacionResponse marcarLeida(@PathVariable Long usuarioId,
            @PathVariable Long notificacionId) {
        return notificacionService.marcarLeida(usuarioId, notificacionId);
    }

    @PutMapping("/leidas")
    public Map<String, Integer> marcarTodasLeidas(@PathVariable Long usuarioId) {
        return Map.of("marcadas", notificacionService.marcarTodasLeidas(usuarioId));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> manejarError(ResponseStatusException e) {
        String mensaje = e.getReason() != null ? e.getReason() : "No se pudo completar la operación";
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", mensaje));
    }
}