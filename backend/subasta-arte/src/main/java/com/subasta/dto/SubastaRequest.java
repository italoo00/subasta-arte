package com.subasta.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record SubastaRequest(
        @NotNull(message = "La obra es obligatoria")
        Long obraId,

        @NotNull(message = "La fecha de inicio es obligatoria")
        LocalDateTime fechaInicio,

        @NotNull(message = "La fecha de fin es obligatoria")
        LocalDateTime fechaFin,

        @NotBlank(message = "El tipo de subasta es obligatorio")
        String tipoSubasta,

        BigDecimal precioReserva,

        @NotBlank(message = "El tipo de incremento es obligatorio")
        String tipoIncremento,

        @NotNull(message = "El valor del incremento es obligatorio")
        @DecimalMin(value = "0.01", message = "El valor del incremento debe ser mayor que cero")
        BigDecimal valorIncremento
) {
}
