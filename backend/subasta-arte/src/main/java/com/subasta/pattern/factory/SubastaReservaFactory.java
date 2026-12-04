package com.subasta.pattern.factory;

import com.subasta.dto.SubastaRequest;
import com.subasta.entity.Obra;
import com.subasta.entity.Subasta;
import org.springframework.stereotype.Component;

@Component
public class SubastaReservaFactory implements SubastaFactory {

    @Override
    public TipoSubasta tipo() {
        return TipoSubasta.RESERVA;
    }

    @Override
    public Subasta crear(SubastaRequest solicitud, Obra obra) {
        if (solicitud.precioReserva() == null) {
            throw new IllegalArgumentException(
                    "El precio de reserva es obligatorio para una subasta con reserva");
        }
        Subasta subasta = SubastaFactory.preparar(solicitud, obra, tipo());
        subasta.setPrecioReserva(solicitud.precioReserva());
        return subasta;
    }
}
