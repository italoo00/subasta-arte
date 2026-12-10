package com.subasta.service;

import com.subasta.entity.Usuario;
import com.subasta.exception.NegocioException;
import com.subasta.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * Centraliza la validación del usuario que realiza una acción sensible.
 * Si no se envía solicitante se mantiene la compatibilidad con clientes
 * existentes; cuando se envía, debe existir y estar verificado.
 */
@Service
public class PermisoUsuarioService {

    private final UsuarioRepository usuarioRepository;

    public PermisoUsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public void validarVerificado(Long solicitanteId, String mensaje) {
        if (solicitanteId == null) {
            return;
        }

        Usuario solicitante = usuarioRepository.findById(solicitanteId).orElse(null);
        if (solicitante == null || !solicitante.isVerificado()) {
            throw new NegocioException(mensaje, HttpStatus.FORBIDDEN);
        }
    }
}
