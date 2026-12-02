package com.subasta.service;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;
import com.subasta.pattern.state.*;
import com.subasta.repository.SubastaRepository;
import org.springframework.stereotype.Service;

@Service
public class SubastaCicloVidaService {

    private final SubastaRepository subastaRepository;

    public SubastaCicloVidaService(SubastaRepository subastaRepository) {
        this.subastaRepository = subastaRepository;
    }

    private EstadoSubastaState resolverEstado(EstadoSubasta estado) {
        if (estado == null) {
            return new ProgramadaState();
        }
        return switch (estado) {
            case PROGRAMADA -> new ProgramadaState();
            case ACTIVA -> new ActivaState();
            case CERRADA -> new CerradaState();
            case ADJUDICADA -> new AdjudicadaState();
        };
    }

    public Subasta activarSubasta(Long subastaId) {
        Subasta subasta = obtenerSubasta(subastaId);
        resolverEstado(subasta.getEstado()).activar(subasta);
        return subastaRepository.save(subasta);
    }

    public Subasta cerrarSubasta(Long subastaId) {
        Subasta subasta = obtenerSubasta(subastaId);
        resolverEstado(subasta.getEstado()).cerrar(subasta);
        return subastaRepository.save(subasta);
    }

    public Subasta adjudicarSubasta(Long subastaId) {
        Subasta subasta = obtenerSubasta(subastaId);
        resolverEstado(subasta.getEstado()).adjudicar(subasta);
        return subastaRepository.save(subasta);
    }

    private Subasta obtenerSubasta(Long subastaId) {
        return subastaRepository.findById(subastaId)
                .orElseThrow(() -> new RuntimeException("Subasta no encontrada con ID: " + subastaId));
    }
}