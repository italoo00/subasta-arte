package com.subasta.service;

import com.subasta.entity.Usuario;
import com.subasta.exception.NegocioException;
import com.subasta.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class PermisoUsuarioServiceTest {

    private static final String MENSAJE = "Solo los usuarios verificados pueden realizar esta acción";

    private final UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
    private final PermisoUsuarioService permisoUsuarioService =
            new PermisoUsuarioService(usuarioRepository);

    @Test
    void permiteLaAccionCuandoNoSeEnviaSolicitante() {
        assertDoesNotThrow(() -> permisoUsuarioService.validarVerificado(null, MENSAJE));
    }

    @Test
    void permiteLaAccionCuandoElSolicitanteEstaVerificado() {
        when(usuarioRepository.findById(1L))
                .thenReturn(Optional.of(new Usuario(1L, "italo", "italo@correo.com", "x", true)));

        assertDoesNotThrow(() -> permisoUsuarioService.validarVerificado(1L, MENSAJE));
    }

    @Test
    void rechazaSolicitanteNoVerificadoCon403() {
        when(usuarioRepository.findById(4L))
                .thenReturn(Optional.of(new Usuario(4L, "valeria", "valeria@correo.com", "x", false)));

        NegocioException excepcion = assertThrows(
                NegocioException.class,
                () -> permisoUsuarioService.validarVerificado(4L, MENSAJE)
        );

        assertEquals(HttpStatus.FORBIDDEN, excepcion.getEstado());
        assertEquals(MENSAJE, excepcion.getMessage());
    }

    @Test
    void rechazaSolicitanteInexistenteCon403() {
        when(usuarioRepository.findById(99L)).thenReturn(Optional.empty());

        NegocioException excepcion = assertThrows(
                NegocioException.class,
                () -> permisoUsuarioService.validarVerificado(99L, MENSAJE)
        );

        assertEquals(HttpStatus.FORBIDDEN, excepcion.getEstado());
        assertEquals(MENSAJE, excepcion.getMessage());
    }
}
