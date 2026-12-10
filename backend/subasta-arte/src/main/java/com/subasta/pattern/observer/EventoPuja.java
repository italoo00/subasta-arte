package com.subasta.pattern.observer;

import com.subasta.entity.Puja;
import com.subasta.entity.Subasta;

import java.math.BigDecimal;

public record EventoPuja(
        Puja puja,
        Subasta subasta,
        Long postorAnteriorId, // null si es la primera puja
        BigDecimal precioAnterior) {
}