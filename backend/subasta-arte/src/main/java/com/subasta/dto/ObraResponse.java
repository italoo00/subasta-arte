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
        Long propietarioId
) {

    public static ObraResponse desde(Obra obra) {
        return new ObraResponse(
                obra.getId(),
                obra.getTitulo(),
                obra.getArtista(),
                obra.getDescripcion(),
                obra.getImagenUrl(),
                obra.getPrecioBase(),
                obra.getPropietarioId()
        );
    }
}
