package com.subasta.pattern.factory;

import com.subasta.dto.SubastaRequest;
import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Obra;
import com.subasta.entity.Subasta;

import java.util.Locale;

/**
 * Patrón Factory Method: cada fábrica concreta decide cómo construir
 * una subasta normal o una subasta con precio de reserva.
 */
public interface SubastaFactory {

    TipoSubasta tipo();

    Subasta crear(SubastaRequest solicitud, Obra obra);

    static Subasta preparar(SubastaRequest solicitud, Obra obra, TipoSubasta tipo) {
        Subasta subasta = new Subasta();
        subasta.setObra(obra);
        subasta.setFechaInicio(solicitud.fechaInicio());
        subasta.setFechaFin(solicitud.fechaFin());
        subasta.setEstado(EstadoSubasta.PROGRAMADA);
        subasta.setTipoSubasta(tipo.name());
        subasta.setPrecioActual(obra.getPrecioBase());
        subasta.setTipoIncremento(solicitud.tipoIncremento().trim().toUpperCase(Locale.ROOT));
        subasta.setValorIncremento(solicitud.valorIncremento());
        return subasta;
    }
}
