package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;
import com.subasta.exception.NegocioException;
import org.springframework.http.HttpStatus;

public class AdjudicadaState implements EstadoSubastaState {

    @Override
    public void activar(Subasta subasta) {
        throw new NegocioException("La subasta ya está ADJUDICADA y finalizada.", HttpStatus.CONFLICT);
    }

    @Override
    public void cerrar(Subasta subasta) {
        throw new NegocioException("La subasta ya está ADJUDICADA y finalizada.", HttpStatus.CONFLICT);
    }

    @Override
    public void adjudicar(Subasta subasta) {
        throw new NegocioException("La subasta ya fue ADJUDICADA.", HttpStatus.CONFLICT);
    }

    @Override
    public EstadoSubasta getEstado() {
        return EstadoSubasta.ADJUDICADA;
    }
}