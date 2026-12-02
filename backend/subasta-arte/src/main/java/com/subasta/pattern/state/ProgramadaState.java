package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;

public class ProgramadaState implements EstadoSubastaState {

    @Override
    public void activar(Subasta subasta) {
        subasta.setEstado(EstadoSubasta.ACTIVA);
    }

    @Override
    public void cerrar(Subasta subasta) {
        throw new RuntimeException("No se puede cerrar una subasta que aún está PROGRAMADA.");
    }

    @Override
    public void adjudicar(Subasta subasta) {
        throw new RuntimeException("No se puede adjudicar una subasta que aún está PROGRAMADA.");
    }

    @Override
    public EstadoSubasta getEstado() {
        return EstadoSubasta.PROGRAMADA;
    }
}