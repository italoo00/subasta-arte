package com.subasta.dto;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record SubastaResponse(
        Long id,
        ObraResponse obra,
        LocalDateTime fechaInicio,
        LocalDateTime fechaFin,
        EstadoSubasta estado,
        String tipoSubasta,
        BigDecimal precioReserva,
        BigDecimal precioActual,
        String tipoIncremento,
        BigDecimal valorIncremento,
        Long postorActualId,
        Long ganadorId,
        BigDecimal montoFinal
) {

    public static SubastaResponse desde(Subasta subasta) {
        return new SubastaResponse(
                subasta.getId(),
                ObraResponse.desde(subasta.getObra()),
                subasta.getFechaInicio(),
                subasta.getFechaFin(),
                subasta.getEstado(),
                subasta.getTipoSubasta(),
                subasta.getPrecioReserva(),
                subasta.getPrecioActual(),
                subasta.getTipoIncremento(),
                subasta.getValorIncremento(),
                subasta.getPostorActualId(),
                subasta.getGanadorId(),
                subasta.getMontoFinal()
        );
    }
}