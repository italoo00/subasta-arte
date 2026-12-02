package com.subasta.controller;

import com.subasta.entity.Subasta;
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
    public ResponseEntity<Subasta> activar(@PathVariable Long id) {
        return ResponseEntity.ok(cicloVidaService.activarSubasta(id));
    }

    @PutMapping("/{id}/cerrar")
    public ResponseEntity<Subasta> cerrar(@PathVariable Long id) {
        return ResponseEntity.ok(cicloVidaService.cerrarSubasta(id));
    }

    @PutMapping("/{id}/adjudicar")
    public ResponseEntity<Subasta> adjudicar(@PathVariable Long id) {
        return ResponseEntity.ok(cicloVidaService.adjudicarSubasta(id));
    }
}