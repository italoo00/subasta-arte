package com.subasta.controller;

import com.subasta.dto.SubastaResponse;
import com.subasta.service.SubastaCicloVidaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/subastas")
public class SubastaCicloVidaController {

    private final SubastaCicloVidaService cicloVidaService;

    public SubastaCicloVidaController(SubastaCicloVidaService cicloVidaService) {
        this.cicloVidaService = cicloVidaService;
    }

    @PutMapping("/{id}/activar")
    public ResponseEntity<SubastaResponse> activar(@PathVariable Long id) {
        return ResponseEntity.ok(SubastaResponse.desde(cicloVidaService.activarSubasta(id)));
    }

    @PutMapping("/{id}/cerrar")
    public ResponseEntity<SubastaResponse> cerrar(@PathVariable Long id) {
        return ResponseEntity.ok(SubastaResponse.desde(cicloVidaService.cerrarSubasta(id)));
    }

    @PutMapping("/{id}/adjudicar")
    public ResponseEntity<SubastaResponse> adjudicar(@PathVariable Long id) {
        return ResponseEntity.ok(SubastaResponse.desde(cicloVidaService.adjudicarSubasta(id)));
    }
}