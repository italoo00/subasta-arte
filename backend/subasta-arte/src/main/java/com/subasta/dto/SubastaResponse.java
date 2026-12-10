package com.subasta.dto;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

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
        String postorActualUsername,
        Long ganadorId,
        String ganadorUsername,
        BigDecimal montoFinal
) {

    public static SubastaResponse desde(Subasta subasta, Map<Long, String> nombres) {
        Long propietarioId = subasta.getObra() != null
                ? subasta.getObra().getPropietarioId()
                : null;

        return new SubastaResponse(
                subasta.getId(),
                ObraResponse.desde(
                        subasta.getObra(),
                        nombre(nombres, propietarioId)
                ),
                subasta.getFechaInicio(),
                subasta.getFechaFin(),
                subasta.getEstado(),
                subasta.getTipoSubasta(),
                subasta.getPrecioReserva(),
                subasta.getPrecioActual(),
                subasta.getTipoIncremento(),
                subasta.getValorIncremento(),
                subasta.getPostorActualId(),
                nombre(nombres, subasta.getPostorActualId()),
                subasta.getGanadorId(),
                nombre(nombres, subasta.getGanadorId()),
                subasta.getMontoFinal()
        );
    }

    private static String nombre(Map<Long, String> nombres, Long id) {
        return id == null ? null : nombres.get(id);
    }
}
