package com.subasta.controller;

import com.subasta.dto.SubastaResponse;
import com.subasta.service.SubastaCicloVidaService;
import com.subasta.service.SubastaResponseMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/subastas")
public class SubastaCicloVidaController {

    private final SubastaCicloVidaService cicloVidaService;
    private final SubastaResponseMapper subastaResponseMapper;

    public SubastaCicloVidaController(SubastaCicloVidaService cicloVidaService,
                                      SubastaResponseMapper subastaResponseMapper) {
        this.cicloVidaService = cicloVidaService;
        this.subastaResponseMapper = subastaResponseMapper;
    }

    @PutMapping("/{id}/activar")
    public ResponseEntity<SubastaResponse> activar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId) {
        return ResponseEntity.ok(
                subastaResponseMapper.aResponse(cicloVidaService.activarSubasta(id, solicitanteId)));
    }

    @PutMapping("/{id}/cerrar")
    public ResponseEntity<SubastaResponse> cerrar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId) {
        return ResponseEntity.ok(
                subastaResponseMapper.aResponse(cicloVidaService.cerrarSubasta(id, solicitanteId)));
    }

    @PutMapping("/{id}/adjudicar")
    public ResponseEntity<SubastaResponse> adjudicar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId) {
        return ResponseEntity.ok(
                subastaResponseMapper.aResponse(cicloVidaService.adjudicarSubasta(id, solicitanteId)));
    }
}
