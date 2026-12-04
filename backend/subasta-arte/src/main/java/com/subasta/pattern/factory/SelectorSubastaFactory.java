package com.subasta.pattern.factory;

import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Component
public class SelectorSubastaFactory {

    private final Map<TipoSubasta, SubastaFactory> fabricas = new EnumMap<>(TipoSubasta.class);

    public SelectorSubastaFactory(List<SubastaFactory> lista) {
        for (SubastaFactory fabrica : lista) {
            fabricas.put(fabrica.tipo(), fabrica);
        }
    }

    public SubastaFactory obtener(String tipoSubasta) {
        return obtener(TipoSubasta.desde(tipoSubasta));
    }

    public SubastaFactory obtener(TipoSubasta tipoSubasta) {
        SubastaFactory fabrica = fabricas.get(tipoSubasta);
        if (fabrica == null) {
            throw new IllegalArgumentException("No existe una fábrica para el tipo " + tipoSubasta);
        }
        return fabrica;
    }
}
