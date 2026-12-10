package com.subasta.service;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;
import com.subasta.exception.NegocioException;
import com.subasta.pattern.state.*;
import com.subasta.repository.SubastaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SubastaCicloVidaService {

    private static final String MENSAJE_PERMISO =
            "Solo los usuarios verificados pueden gestionar el ciclo de vida de la subasta";

    private final SubastaRepository subastaRepository;
    private final PermisoUsuarioService permisoUsuarioService;

    public SubastaCicloVidaService(SubastaRepository subastaRepository,
                                   PermisoUsuarioService permisoUsuarioService) {
        this.subastaRepository = subastaRepository;
        this.permisoUsuarioService = permisoUsuarioService;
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

    @Transactional
    public Subasta activarSubasta(Long subastaId) {
        return activarSubasta(subastaId, null);
    }

    @Transactional
    public Subasta activarSubasta(Long subastaId, Long solicitanteId) {
        permisoUsuarioService.validarVerificado(solicitanteId, MENSAJE_PERMISO);
        Subasta subasta = obtenerSubasta(subastaId);
        resolverEstado(subasta.getEstado()).activar(subasta);
        return subastaRepository.save(subasta);
    }

    @Transactional
    public Subasta cerrarSubasta(Long subastaId) {
        return cerrarSubasta(subastaId, null);
    }

    @Transactional
    public Subasta cerrarSubasta(Long subastaId, Long solicitanteId) {
        permisoUsuarioService.validarVerificado(solicitanteId, MENSAJE_PERMISO);
        Subasta subasta = obtenerSubasta(subastaId);
        resolverEstado(subasta.getEstado()).cerrar(subasta);
        return subastaRepository.save(subasta);
    }

    @Transactional
    public Subasta adjudicarSubasta(Long subastaId) {
        return adjudicarSubasta(subastaId, null);
    }

    @Transactional
    public Subasta adjudicarSubasta(Long subastaId, Long solicitanteId) {
        permisoUsuarioService.validarVerificado(solicitanteId, MENSAJE_PERMISO);
        // Si la fecha de cierre ya pasó, primero se refleja el cierre automático.
        sincronizarEstados();
        Subasta subasta = obtenerSubasta(subastaId);
        resolverEstado(subasta.getEstado()).adjudicar(subasta);
        return subastaRepository.save(subasta);
    }

    /**
     * Avanza automaticamente las subastas segun su calendario:
     * PROGRAMADA -> ACTIVA al llegar a fechaInicio,
     * ACTIVA -> CERRADA al llegar a fechaFin (y PROGRAMADA -> CERRADA si
     * ambas fechas ya pasaron). La adjudicacion sigue siendo una accion
     * explicita del organizador.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void sincronizarEstados() {
        LocalDateTime ahora = LocalDateTime.now();
        List<Subasta> subastas = subastaRepository.findAll();

        for (Subasta subasta : subastas) {
            boolean cambio = false;

            if (subasta.getEstado() == EstadoSubasta.PROGRAMADA
                    && !ahora.isBefore(subasta.getFechaInicio())) {
                if (ahora.isBefore(subasta.getFechaFin())) {
                    resolverEstado(EstadoSubasta.PROGRAMADA).activar(subasta);
                } else {
                    resolverEstado(EstadoSubasta.PROGRAMADA).activar(subasta);
                    resolverEstado(EstadoSubasta.ACTIVA).cerrar(subasta);
                }
                cambio = true;
            } else if (subasta.getEstado() == EstadoSubasta.ACTIVA
                    && !ahora.isBefore(subasta.getFechaFin())) {
                resolverEstado(EstadoSubasta.ACTIVA).cerrar(subasta);
                cambio = true;
            }

            if (cambio) {
                subastaRepository.save(subasta);
            }
        }
    }

    private Subasta obtenerSubasta(Long subastaId) {
        return subastaRepository.findById(subastaId)
                .orElseThrow(() -> new NegocioException(
                        "Subasta no encontrada con ID: " + subastaId, HttpStatus.NOT_FOUND));
    }
}
