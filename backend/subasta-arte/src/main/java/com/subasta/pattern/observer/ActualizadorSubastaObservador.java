package com.subasta.pattern.observer;

import com.subasta.entity.Subasta;
import com.subasta.repository.SubastaRepository;
import org.springframework.stereotype.Component;

@Component
public class ActualizadorSubastaObservador implements PujaObservador {

    private final SubastaRepository subastaRepository;

    public ActualizadorSubastaObservador(SubastaRepository subastaRepository) {
        this.subastaRepository = subastaRepository;
    }

    @Override
    public void alRegistrarPuja(EventoPuja evento) {
        Subasta subasta = evento.subasta();
        subasta.setPrecioActual(evento.puja().getMonto());
        subasta.setPostorActualId(evento.puja().getPostor().getId());
        subastaRepository.save(subasta);
    }
}