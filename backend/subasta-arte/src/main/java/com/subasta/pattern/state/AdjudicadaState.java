package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;

public class AdjudicadaState implements EstadoSubastaState {

    @Override
    public void activar(Subasta subasta) {
        throw new RuntimeException("La subasta ya está ADJUDICADA y finalizada.");
    }

    @Override
    public void cerrar(Subasta subasta) {
        throw new RuntimeException("La subasta ya está ADJUDICADA y finalizada.");
    }

    @Override
    public void adjudicar(Subasta subasta) {
        throw new RuntimeException("La subasta ya fue ADJUDICADA.");
    }

    @Override
    public EstadoSubasta getEstado() {
        return EstadoSubasta.ADJUDICADA;
    }
}