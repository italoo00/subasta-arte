package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;

public class ActivaState implements EstadoSubastaState {

    @Override
    public void activar(Subasta subasta) {
        throw new RuntimeException("La subasta ya se encuentra ACTIVA.");
    }

    @Override
    public void cerrar(Subasta subasta) {
        subasta.setEstado(EstadoSubasta.CERRADA);
    }

    @Override
    public void adjudicar(Subasta subasta) {
        throw new RuntimeException("Debes CERRAR la subasta antes de adjudicarla.");
    }

    @Override
    public EstadoSubasta getEstado() {
        return EstadoSubasta.ACTIVA;
    }
}