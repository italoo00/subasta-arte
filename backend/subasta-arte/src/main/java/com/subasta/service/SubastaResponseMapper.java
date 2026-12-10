package com.subasta.service;

import com.subasta.dto.SubastaResponse;
import com.subasta.entity.Subasta;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Construye SubastaResponse con los usernames del propietario de la obra,
 * del mejor postor y del ganador (si existen).
 */
@Service
public class SubastaResponseMapper {

    private final UsuarioNombreResolver usuarioNombreResolver;

    public SubastaResponseMapper(UsuarioNombreResolver usuarioNombreResolver) {
        this.usuarioNombreResolver = usuarioNombreResolver;
    }

    public SubastaResponse aResponse(Subasta subasta) {
        return aResponse(List.of(subasta)).get(0);
    }

    public List<SubastaResponse> aResponse(List<Subasta> subastas) {
        List<Long> ids = new ArrayList<>();
        for (Subasta subasta : subastas) {
            if (subasta.getObra() != null) {
                ids.add(subasta.getObra().getPropietarioId());
            }
            ids.add(subasta.getPostorActualId());
            ids.add(subasta.getGanadorId());
        }

        Map<Long, String> nombres = usuarioNombreResolver.resolver(ids);

        return subastas.stream()
                .map(subasta -> SubastaResponse.desde(subasta, nombres))
                .toList();
    }
}
