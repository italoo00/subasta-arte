package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;

public class CerradaState implements EstadoSubastaState {

    @Override
    public void activar(Subasta subasta) {
        throw new RuntimeException("No se puede reactivar una subasta CERRADA.");
    }

    @Override
    public void cerrar(Subasta subasta) {
        throw new RuntimeException("La subasta ya está CERRADA.");
    }

    @Override
    public void adjudicar(Subasta subasta) {
        if (subasta.getPostorActualId() == null) {
            throw new RuntimeException("No se puede adjudicar la subasta porque no hay postor ganador.");
        }
        subasta.setEstado(EstadoSubasta.ADJUDICADA);
    }

    @Override
    public EstadoSubasta getEstado() {
        return EstadoSubasta.CERRADA;
    }
}