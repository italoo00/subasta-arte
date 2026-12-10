package com.subasta.exception;

import com.subasta.controller.ObraController;
import com.subasta.controller.SubastaController;
import org.springframework.context.support.DefaultMessageSourceResolvable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/**
 * Manejo de errores limitado a los controladores de Obra y Subasta.
 * No altera las respuestas de los módulos de usuarios, pujas o ciclo de vida.
 */
@RestControllerAdvice(assignableTypes = {ObraController.class, SubastaController.class})
public class ManejadorErroresModulo {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> manejarEstado(ResponseStatusException ex) {
        String mensaje = ex.getReason() != null ? ex.getReason() : "No se pudo completar la operación";
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", mensaje));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> manejarValidacion(MethodArgumentNotValidException ex) {
        String mensaje = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(DefaultMessageSourceResolvable::getDefaultMessage)
                .orElse("Los datos enviados no son válidos");

        return ResponseEntity.badRequest().body(Map.of("message", mensaje));
    }
}
