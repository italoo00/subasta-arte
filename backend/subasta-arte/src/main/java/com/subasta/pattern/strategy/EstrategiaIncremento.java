package com.subasta.pattern.strategy;

import java.math.BigDecimal;

public interface EstrategiaIncremento {
    // Indica si la regla es Fijo o Porcentual
    String getTipo();

    // Devuelve la puja minima valida a partir del precio actual
    BigDecimal calculoMinimo(BigDecimal precioActual, BigDecimal valorIncremento);
}
