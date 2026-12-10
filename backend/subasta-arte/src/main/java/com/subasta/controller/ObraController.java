package com.subasta.controller;

import com.subasta.dto.ObraRequest;
import com.subasta.dto.ObraResponse;
import com.subasta.service.ObraService;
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
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/obras")
public class ObraController {

    private final ObraService obraService;

    public ObraController(ObraService obraService) {
        this.obraService = obraService;
    }

    @GetMapping
    public ResponseEntity<List<ObraResponse>> listar() {
        return ResponseEntity.ok(obraService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ObraResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(obraService.obtener(id));
    }

    @PostMapping
    public ResponseEntity<ObraResponse> crear(
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId,
            @Valid @RequestBody ObraRequest solicitud) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(obraService.crear(solicitud, solicitanteId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ObraResponse> actualizar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId,
            @Valid @RequestBody ObraRequest solicitud) {
        return ResponseEntity.ok(obraService.actualizar(id, solicitud, solicitanteId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId) {
        obraService.eliminar(id, solicitanteId);
        return ResponseEntity.noContent().build();
    }
}
