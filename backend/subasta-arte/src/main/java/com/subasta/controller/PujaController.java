package com.subasta.controller;

import com.subasta.dto.PujaRequest;
import com.subasta.dto.PujaResponse;
import com.subasta.exception.PujaException;
import com.subasta.service.PujaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/subastas/{subastaId}/pujas")
public class PujaController {

    private final PujaService pujaService;

    public PujaController(PujaService pujaService) {
        this.pujaService = pujaService;
    }

    @PostMapping
    public ResponseEntity<PujaResponse> pujar(@PathVariable Long subastaId,
            @RequestBody PujaRequest request) {
        PujaResponse respuesta = pujaService.registrarPuja(subastaId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    @GetMapping
    public List<PujaResponse> historial(@PathVariable Long subastaId) {
        return pujaService.listarPujas(subastaId);
    }

    // Convierte el error en una respuesta JSON
    @ExceptionHandler(PujaException.class)
    public ResponseEntity<Map<String, String>> manejarError(PujaException e) {
        return ResponseEntity.status(e.getEstado()).body(Map.of("message", e.getMessage()));
    }
}