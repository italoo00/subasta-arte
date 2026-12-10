package com.subasta.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Mantiene el ciclo de vida de las subastas alineado con el reloj:
 * aunque nadie abra la pantalla, las subastas se activan y cierran solas.
 */
@Component
public class SubastaEstadoScheduler {

    private final SubastaCicloVidaService cicloVidaService;

    public SubastaEstadoScheduler(SubastaCicloVidaService cicloVidaService) {
        this.cicloVidaService = cicloVidaService;
    }

    @Scheduled(fixedDelayString = "${subasta.estado.sync.ms:30000}")
    public void sincronizarEstados() {
        cicloVidaService.sincronizarEstados();
    }
}
