package com.subasta.controller;

import com.subasta.dto.UsuarioRequest;
import com.subasta.dto.UsuarioResponse;
import com.subasta.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping
    public ResponseEntity<UsuarioResponse> registrar(
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId,
            @Valid @RequestBody UsuarioRequest request) {
        UsuarioResponse creado = usuarioService.registrarUsuario(request, solicitanteId);
        return ResponseEntity.status(HttpStatus.CREATED).body(creado);
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> listar() {
        return ResponseEntity.ok(usuarioService.obtenerTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerPorId(id));
    }

    @PutMapping("/{id}/verificar")
    public ResponseEntity<UsuarioResponse> verificar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario-Id", required = false) Long solicitanteId) {
        return ResponseEntity.ok(usuarioService.verificarUsuario(id, solicitanteId));
    }
}