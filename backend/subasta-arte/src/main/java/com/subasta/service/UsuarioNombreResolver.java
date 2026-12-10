package com.subasta.service;

import com.subasta.entity.Usuario;
import com.subasta.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Resuelve IDs de usuario a su username para incluirlo en las respuestas.
 * Si el ID no existe (por ejemplo, un usuario eliminado), devuelve null y
 * el frontend conserva su texto de respaldo.
 */
@Service
public class UsuarioNombreResolver {

    private final UsuarioRepository usuarioRepository;

    public UsuarioNombreResolver(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public Map<Long, String> resolver(Collection<Long> ids) {
        Set<Long> limpios = ids.stream()
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        if (limpios.isEmpty()) {
            return Map.of();
        }

        return usuarioRepository.findAllById(limpios).stream()
                .collect(Collectors.toMap(Usuario::getId, Usuario::getUsername));
    }

    @Transactional(readOnly = true)
    public String resolver(Long id) {
        if (id == null) {
            return null;
        }
        return usuarioRepository.findById(id)
                .map(Usuario::getUsername)
                .orElse(null);
    }
}
