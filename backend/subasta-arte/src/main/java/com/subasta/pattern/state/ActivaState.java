package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;
import com.subasta.exception.NegocioException;
import org.springframework.http.HttpStatus;

public class ActivaState implements EstadoSubastaState {

    @Override
    public void activar(Subasta subasta) {
        throw new NegocioException("La subasta ya se encuentra ACTIVA.", HttpStatus.CONFLICT);
    }

    @Override
    public void cerrar(Subasta subasta) {
        subasta.setEstado(EstadoSubasta.CERRADA);
    }

    @Override
    public void adjudicar(Subasta subasta) {
        throw new NegocioException("Debes CERRAR la subasta antes de adjudicarla.", HttpStatus.CONFLICT);
    }

    @Override
    public EstadoSubasta getEstado() {
        return EstadoSubasta.ACTIVA;
    }
}