package com.subasta.pattern.strategy;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class IncrementoPorcentual implements EstrategiaIncremento {

    @Override
    public String getTipo() {
        return "PORCENTUAL";
    }

    @Override
    public BigDecimal calculoMinimo(BigDecimal precioActual, BigDecimal valorincremento) {
        BigDecimal incremento = precioActual
                .multiply(valorincremento)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        return precioActual.add(incremento);
    }
}
