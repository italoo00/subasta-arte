package com.subasta.pattern.factory;

import java.util.Locale;

public enum TipoSubasta {
    NORMAL,
    RESERVA;

    public static TipoSubasta desde(String valor) {
        if (valor == null || valor.isBlank()) {
            throw new IllegalArgumentException("El tipo de subasta es obligatorio");
        }
        try {
            return TipoSubasta.valueOf(valor.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(
                    "Tipo de subasta no válido: " + valor + ". Use NORMAL o RESERVA.");
        }
    }
}
