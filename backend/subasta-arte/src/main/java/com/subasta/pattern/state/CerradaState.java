package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;
import com.subasta.exception.NegocioException;
import org.springframework.http.HttpStatus;

public class CerradaState implements EstadoSubastaState {

    @Override
    public void activar(Subasta subasta) {
        throw new NegocioException("No se puede reactivar una subasta CERRADA.", HttpStatus.CONFLICT);
    }

    @Override
    public void cerrar(Subasta subasta) {
        throw new NegocioException("La subasta ya está CERRADA.", HttpStatus.CONFLICT);
    }

    @Override
    public void adjudicar(Subasta subasta) {
        if (subasta.getPostorActualId() == null) {
            throw new NegocioException("No se puede adjudicar la subasta porque no hay postor ganador.",
                    HttpStatus.CONFLICT);
        }
        subasta.setGanadorId(subasta.getPostorActualId());
        subasta.setMontoFinal(subasta.getPrecioActual());
        subasta.setEstado(EstadoSubasta.ADJUDICADA);
    }

    @Override
    public EstadoSubasta getEstado() {
        return EstadoSubasta.CERRADA;
    }
}