package com.subasta.service;

import com.subasta.dto.UsuarioRequest;
import com.subasta.dto.UsuarioResponse;
import com.subasta.entity.Usuario;
import com.subasta.exception.NegocioException;
import com.subasta.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UsuarioServiceTest {

    private final UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
    private final PermisoUsuarioService permisoUsuarioService =
            new PermisoUsuarioService(usuarioRepository);
    private final UsuarioService usuarioService =
            new UsuarioService(usuarioRepository, permisoUsuarioService);

    @Test
    void rechazaSolicitanteNoVerificadoCon403() {
        Usuario noVerificado = new Usuario(2L, "valeria", "valeria@correo.com", "x", false);
        when(usuarioRepository.findById(2L)).thenReturn(Optional.of(noVerificado));

        NegocioException excepcion = assertThrows(
                NegocioException.class,
                () -> usuarioService.registrarUsuario(solicitud(false), 2L)
        );

        assertEquals(HttpStatus.FORBIDDEN, excepcion.getEstado());
        assertEquals(
                "Solo los usuarios verificados pueden registrar nuevos usuarios",
                excepcion.getMessage()
        );
        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    @Test
    void rechazaSolicitanteInexistenteCon403() {
        when(usuarioRepository.findById(99L)).thenReturn(Optional.empty());

        NegocioException excepcion = assertThrows(
                NegocioException.class,
                () -> usuarioService.registrarUsuario(solicitud(false), 99L)
        );

        assertEquals(HttpStatus.FORBIDDEN, excepcion.getEstado());
        assertEquals(
                "Solo los usuarios verificados pueden registrar nuevos usuarios",
                excepcion.getMessage()
        );
        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    @Test
    void respetaElEstadoVerificadoEnviadoEnElDto() {
        Usuario solicitante = new Usuario(1L, "italo", "italo@correo.com", "x", true);
        when(usuarioRepository.findById(1L)).thenReturn(Optional.of(solicitante));
        when(usuarioRepository.existsByUsername("sofia.mendez")).thenReturn(false);
        when(usuarioRepository.existsByEmail("sofia@correo.com")).thenReturn(false);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacion -> {
            Usuario guardado = invocacion.getArgument(0);
            guardado.setId(10L);
            return guardado;
        });

        UsuarioResponse respuesta = usuarioService.registrarUsuario(solicitud(true), 1L);

        assertTrue(respuesta.isVerificado());

        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(captor.capture());
        assertTrue(captor.getValue().isVerificado());
    }

    @Test
    void mantieneCompatibilidadCuandoNoLlegaElSolicitante() {
        when(usuarioRepository.existsByUsername("sofia.mendez")).thenReturn(false);
        when(usuarioRepository.existsByEmail("sofia@correo.com")).thenReturn(false);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacion -> {
            Usuario guardado = invocacion.getArgument(0);
            guardado.setId(11L);
            return guardado;
        });

        UsuarioResponse respuesta = usuarioService.registrarUsuario(solicitud(false));

        assertEquals(11L, respuesta.getId());
        assertEquals(false, respuesta.isVerificado());
    }

    @Test
    void generaEmailYPasswordPorDefectoCuandoSoloLlegaUsername() {
        when(usuarioRepository.existsByUsername("Sofía Méndez")).thenReturn(false);
        when(usuarioRepository.existsByEmail(anyString())).thenReturn(false);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacion -> {
            Usuario guardado = invocacion.getArgument(0);
            guardado.setId(12L);
            return guardado;
        });

        UsuarioRequest solicitud = new UsuarioRequest();
        solicitud.setUsername("Sofía Méndez");

        UsuarioResponse respuesta = usuarioService.registrarUsuario(solicitud);

        assertEquals("sofia.mendez@subasta.local", respuesta.getEmail());

        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(captor.capture());
        assertEquals("123456", captor.getValue().getPassword());
        assertEquals(false, captor.getValue().isVerificado());
    }

    @Test
    void agregaSufijoSiElCorreoGeneradoYaExiste() {
        when(usuarioRepository.existsByUsername("sofia.mendez")).thenReturn(false);
        when(usuarioRepository.existsByEmail("sofia.mendez@subasta.local")).thenReturn(true);
        when(usuarioRepository.existsByEmail("sofia.mendez2@subasta.local")).thenReturn(false);
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocacion -> {
            Usuario guardado = invocacion.getArgument(0);
            guardado.setId(13L);
            return guardado;
        });

        UsuarioRequest solicitud = new UsuarioRequest();
        solicitud.setUsername("sofia.mendez");

        UsuarioResponse respuesta = usuarioService.registrarUsuario(solicitud);

        assertEquals("sofia.mendez2@subasta.local", respuesta.getEmail());
    }

    private UsuarioRequest solicitud(boolean verificado) {
        UsuarioRequest solicitud = new UsuarioRequest();
        solicitud.setUsername("sofia.mendez");
        solicitud.setEmail("sofia@correo.com");
        solicitud.setVerificado(verificado);
        return solicitud;
    }
}
