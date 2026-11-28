package com.subasta.pattern.strategy;

import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class SelectorEstrategiaIncremento {
    private final Map<String, EstrategiaIncremento> estrategias = new HashMap<>();

    // Aqui se entrega TODAS las clases que implementan EstrategiaIncremento
    public SelectorEstrategiaIncremento(List<EstrategiaIncremento> lista) {
        for (EstrategiaIncremento estrategia : lista) {
            estrategias.put(estrategia.getTipo(), estrategia);
        }
    }

    public EstrategiaIncremento obtener(String tipoIncremento) {
        EstrategiaIncremento estrategia = estrategias.get(tipoIncremento);
        if (estrategia == null) {
            throw new IllegalArgumentException(
                    "Tipo de incremento no válido: " + tipoIncremento);
        }
        return estrategia;
    }
}
