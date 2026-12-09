package com.subasta.service;

import com.subasta.dto.UsuarioRequest;
import com.subasta.dto.UsuarioResponse;
import com.subasta.entity.Usuario;
import com.subasta.exception.NegocioException;
import com.subasta.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public UsuarioResponse registrarUsuario(UsuarioRequest request) {
        if (request == null) {
            throw new NegocioException("Los datos del usuario son obligatorios.", HttpStatus.BAD_REQUEST);
        }

        String username = request.getUsername() != null ? request.getUsername().trim() : "";
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";

        if (username.isEmpty() || email.isEmpty()) {
            throw new NegocioException("Debes indicar username y email válidos.", HttpStatus.BAD_REQUEST);
        }

        if (usuarioRepository.existsByUsername(username)) {
            throw new NegocioException("El nombre de usuario ya está registrado.", HttpStatus.CONFLICT);
        }
        if (usuarioRepository.existsByEmail(email)) {
            throw new NegocioException("El correo electrónico ya está registrado.", HttpStatus.CONFLICT);
        }

        Usuario usuario = new Usuario();
        usuario.setUsername(username);
        usuario.setEmail(email);
        String password = (request.getPassword() != null && !request.getPassword().isBlank())
                ? request.getPassword()
                : "SIN_LOGIN_DEFAULT";
        usuario.setPassword(password);
        usuario.setVerificado(false);

        Usuario guardado = usuarioRepository.save(usuario);
        return convertirAResponse(guardado);
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> obtenerTodos() {
        return usuarioRepository.findAll().stream()
                .map(this::convertirAResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtenerPorId(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Usuario no encontrado con ID: " + id, HttpStatus.NOT_FOUND));
        return convertirAResponse(usuario);
    }

    @Transactional
    public UsuarioResponse verificarUsuario(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Usuario no encontrado con ID: " + id, HttpStatus.NOT_FOUND));

        if (usuario.isVerificado()) {
            throw new NegocioException("El usuario ya se encuentra verificado.", HttpStatus.CONFLICT);
        }

        usuario.setVerificado(true);
        Usuario actualizado = usuarioRepository.save(usuario);
        return convertirAResponse(actualizado);
    }

    private UsuarioResponse convertirAResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getUsername(),
                usuario.getEmail(),
                usuario.isVerificado()
        );
    }
}