package com.subasta.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record ObraRequest(
        @NotBlank(message = "El título es obligatorio")
        String titulo,

        @NotBlank(message = "El artista es obligatorio")
        String artista,

        String descripcion,

        String imagenUrl,

        @NotNull(message = "El precio base es obligatorio")
        @DecimalMin(value = "0.01", message = "El precio base debe ser mayor que cero")
        BigDecimal precioBase,

        @NotNull(message = "El propietario es obligatorio")
        Long propietarioId
) {
}
