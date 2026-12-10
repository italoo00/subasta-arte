package com.subasta.pattern.strategy;

import org.springframework.stereotype.Component;
import java.math.BigDecimal;

@Component
public class IncrementoFijo implements EstrategiaIncremento {

    @Override
    public String getTipo() {
        return "FIJO";
    }

    @Override
    public BigDecimal calculoMinimo(BigDecimal precioActual, BigDecimal valorIncremento) {
        return precioActual.add(valorIncremento);
    }
}
