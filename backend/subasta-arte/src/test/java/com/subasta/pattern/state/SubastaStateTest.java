package com.subasta.pattern.state;

import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Subasta;
import com.subasta.exception.NegocioException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class SubastaStateTest {

    @Test
    void programadaPasaAActiva() {
        Subasta subasta = new Subasta();
        subasta.setEstado(EstadoSubasta.PROGRAMADA);

        new ProgramadaState().activar(subasta);

        assertEquals(EstadoSubasta.ACTIVA, subasta.getEstado());
    }

    @Test
    void activaPasaACerrada() {
        Subasta subasta = new Subasta();
        subasta.setEstado(EstadoSubasta.ACTIVA);

        new ActivaState().cerrar(subasta);

        assertEquals(EstadoSubasta.CERRADA, subasta.getEstado());
    }

    @Test
    void noSePuedeAdjudicarSinPostor() {
        Subasta subasta = new Subasta();
        subasta.setEstado(EstadoSubasta.CERRADA);

        assertThrows(NegocioException.class, () -> new CerradaState().adjudicar(subasta));
        assertEquals(EstadoSubasta.CERRADA, subasta.getEstado());
    }

    @Test
    void adjudicarRegistraGanadorYMontoFinal() {
        Subasta subasta = new Subasta();
        subasta.setEstado(EstadoSubasta.CERRADA);
        subasta.setPostorActualId(7L);
        subasta.setPrecioActual(new BigDecimal("2650.00"));

        new CerradaState().adjudicar(subasta);

        assertEquals(EstadoSubasta.ADJUDICADA, subasta.getEstado());
        assertEquals(7L, subasta.getGanadorId());
        assertEquals(new BigDecimal("2650.00"), subasta.getMontoFinal());
    }
}
