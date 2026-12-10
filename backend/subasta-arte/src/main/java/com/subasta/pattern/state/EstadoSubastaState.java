package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;

public interface EstadoSubastaState {
    void activar(Subasta subasta);
    void cerrar(Subasta subasta);
    void adjudicar(Subasta subasta);
    EstadoSubasta getEstado();
}