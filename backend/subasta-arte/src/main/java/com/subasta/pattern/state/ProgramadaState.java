package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;
import com.subasta.exception.NegocioException;
import org.springframework.http.HttpStatus;

public class ProgramadaState implements EstadoSubastaState {

    @Override
    public void activar(Subasta subasta) {
        subasta.setEstado(EstadoSubasta.ACTIVA);
    }

    @Override
    public void cerrar(Subasta subasta) {
        throw new NegocioException("No se puede cerrar una subasta que aún está PROGRAMADA.", HttpStatus.CONFLICT);
    }

    @Override
    public void adjudicar(Subasta subasta) {
        throw new NegocioException("No se puede adjudicar una subasta que aún está PROGRAMADA.", HttpStatus.CONFLICT);
    }

    @Override
    public EstadoSubasta getEstado() {
        return EstadoSubasta.PROGRAMADA;
    }
}