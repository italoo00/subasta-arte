package com.subasta.controller;

import com.subasta.dto.SubastaRequest;
import com.subasta.dto.SubastaResponse;
import com.subasta.entity.EstadoSubasta;
import com.subasta.service.SubastaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/subastas")
public class SubastaController {

    private final SubastaService subastaService;

    public SubastaController(SubastaService subastaService) {
        this.subastaService = subastaService;
    }

    @GetMapping
    public ResponseEntity<List<SubastaResponse>> listar(
            @RequestParam(required = false) EstadoSubasta estado) {
        return ResponseEntity.ok(subastaService.listar(estado));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SubastaResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(subastaService.obtener(id));
    }

    @PostMapping
    public ResponseEntity<SubastaResponse> crear(
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId,
            @Valid @RequestBody SubastaRequest solicitud) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(subastaService.crear(solicitud, solicitanteId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SubastaResponse> actualizar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId,
            @Valid @RequestBody SubastaRequest solicitud) {
        return ResponseEntity.ok(subastaService.actualizar(id, solicitud, solicitanteId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId) {
        subastaService.eliminar(id, solicitanteId);
        return ResponseEntity.noContent().build();
    }
}
