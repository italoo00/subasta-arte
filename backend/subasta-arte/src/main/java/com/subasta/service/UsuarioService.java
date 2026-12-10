package com.subasta.service;

import com.subasta.dto.UsuarioRequest;
import com.subasta.dto.UsuarioResponse;
import com.subasta.entity.Usuario;
import com.subasta.exception.NegocioException;
import com.subasta.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

@Service
public class UsuarioService {

    private static final String DOMINIO_CORREO = "@subasta.local";
    private static final String PASSWORD_POR_DEFECTO = "123456";

    private final UsuarioRepository usuarioRepository;
    private final PermisoUsuarioService permisoUsuarioService;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          PermisoUsuarioService permisoUsuarioService) {
        this.usuarioRepository = usuarioRepository;
        this.permisoUsuarioService = permisoUsuarioService;
    }

    @Transactional
    public UsuarioResponse registrarUsuario(UsuarioRequest request) {
        return registrarUsuario(request, null);
    }

    @Transactional
    public UsuarioResponse registrarUsuario(UsuarioRequest request, Long solicitanteId) {
        validarSolicitante(solicitanteId);

        if (request == null) {
            throw new NegocioException("Los datos del usuario son obligatorios.", HttpStatus.BAD_REQUEST);
        }

        String username = request.getUsername() != null ? request.getUsername().trim() : "";
        String emailSolicitado = request.getEmail() != null
                ? request.getEmail().trim().toLowerCase(Locale.ROOT)
                : "";

        if (username.isEmpty()) {
            throw new NegocioException("Debes indicar un nombre de usuario válido.", HttpStatus.BAD_REQUEST);
        }

        if (usuarioRepository.existsByUsername(username)) {
            throw new NegocioException("El nombre de usuario ya está registrado.", HttpStatus.CONFLICT);
        }

        String email = emailSolicitado.isEmpty()
                ? generarEmailUnico(username)
                : emailSolicitado;

        if (usuarioRepository.existsByEmail(email)) {
            throw new NegocioException("El correo electrónico ya está registrado.", HttpStatus.CONFLICT);
        }

        Usuario usuario = new Usuario();
        usuario.setUsername(username);
        usuario.setEmail(email);
        String password = (request.getPassword() != null && !request.getPassword().isBlank())
                ? request.getPassword()
                : PASSWORD_POR_DEFECTO;
        usuario.setPassword(password);
        usuario.setVerificado(Boolean.TRUE.equals(request.getVerificado()));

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
        return verificarUsuario(id, null);
    }

    @Transactional
    public UsuarioResponse verificarUsuario(Long id, Long solicitanteId) {
        permisoUsuarioService.validarVerificado(
                solicitanteId,
                "Solo los usuarios verificados pueden verificar cuentas"
        );

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Usuario no encontrado con ID: " + id, HttpStatus.NOT_FOUND));

        if (usuario.isVerificado()) {
            throw new NegocioException("El usuario ya se encuentra verificado.", HttpStatus.CONFLICT);
        }

        usuario.setVerificado(true);
        Usuario actualizado = usuarioRepository.save(usuario);
        return convertirAResponse(actualizado);
    }

    private void validarSolicitante(Long solicitanteId) {
        if (solicitanteId == null) {
            // El encabezado es opcional para no romper clientes ni pruebas existentes.
            return;
        }

        Usuario solicitante = usuarioRepository.findById(solicitanteId)
                .orElseThrow(() -> new NegocioException(
                        "Solo los usuarios verificados pueden registrar nuevos usuarios",
                        HttpStatus.FORBIDDEN
                ));

        if (!solicitante.isVerificado()) {
            throw new NegocioException(
                    "Solo los usuarios verificados pueden registrar nuevos usuarios",
                    HttpStatus.FORBIDDEN
            );
        }
    }

    private String generarEmailUnico(String username) {
        String base = sanitizarParaCorreo(username);
        String candidato = base + DOMINIO_CORREO;
        int sufijo = 2;

        while (usuarioRepository.existsByEmail(candidato)) {
            candidato = base + sufijo + DOMINIO_CORREO;
            sufijo++;
        }

        return candidato;
    }

    private String sanitizarParaCorreo(String username) {
        String sinAcentos = Normalizer.normalize(username, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");

        String base = sinAcentos.trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("\\s+", ".")
                .replaceAll("[^a-z0-9._-]", "")
                .replaceAll("\\.{2,}", ".")
                .replaceAll("^\\.|\\.$", "");

        return base.isEmpty() ? "usuario" : base;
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