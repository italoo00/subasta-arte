package com.subasta.dto;

import com.subasta.entity.Obra;

import java.math.BigDecimal;

public record ObraResponse(
        Long id,
        String titulo,
        String artista,
        String descripcion,
        String imagenUrl,
        BigDecimal precioBase,
        Long propietarioId,
        String propietarioUsername
) {

    public static ObraResponse desde(Obra obra, String propietarioUsername) {
        return new ObraResponse(
                obra.getId(),
                obra.getTitulo(),
                obra.getArtista(),
                obra.getDescripcion(),
                obra.getImagenUrl(),
                obra.getPrecioBase(),
                obra.getPropietarioId(),
                propietarioUsername
        );
    }
}
